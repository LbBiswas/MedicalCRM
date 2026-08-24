import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";
import { ROLE_CODES } from "../rbac/rbac.constants";

const includeDoctor = {
  department: true,
  degrees: true,
  specializations: { include: { specialization: true } },
  availability: true,
  leaves: true
} satisfies Prisma.DoctorProfileInclude;

export class DoctorsRepository {
  public async search(input: {
    readonly hospitalId: string;
    readonly departmentId?: string;
    readonly specializationId?: string;
    readonly search?: string;
    readonly active?: boolean;
    readonly skip: number;
    readonly take: number;
  }) {
    const where: Prisma.DoctorProfileWhereInput = {
      hospitalId: input.hospitalId,
      deletedAt: null,
      departmentId: input.departmentId,
      active: input.active,
      ...(input.specializationId
        ? { specializations: { some: { specializationId: input.specializationId } } }
        : {}),
      ...(input.search
        ? {
            OR: [
              { firstName: { contains: input.search, mode: "insensitive" } },
              { lastName: { contains: input.search, mode: "insensitive" } },
              { email: { contains: input.search, mode: "insensitive" } },
              { phone: { contains: input.search, mode: "insensitive" } }
            ]
          }
        : {})
    };
    const [content, totalElements] = await prisma.$transaction([
      prisma.doctorProfile.findMany({
        where,
        skip: input.skip,
        take: input.take,
        orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
        include: includeDoctor
      }),
      prisma.doctorProfile.count({ where })
    ]);
    return { content, totalElements };
  }

  public findById(hospitalId: string, id: string) {
    return prisma.doctorProfile.findFirst({
      where: { id, hospitalId, deletedAt: null },
      include: includeDoctor
    });
  }

  public findActiveProfilesByUserAndHospital(input: {
    readonly userId: string;
    readonly hospitalId: string;
  }) {
    return prisma.doctorProfile.findMany({
      where: {
        userId: input.userId,
        hospitalId: input.hospitalId,
        active: true,
        deletedAt: null,
        user: {
          status: "active",
          deletedAt: null
        },
        hospital: {
          status: "active",
          deletedAt: null
        }
      },
      include: includeDoctor,
      take: 2
    });
  }

  public async create(input: {
    readonly data: Prisma.DoctorProfileCreateInput;
    readonly degrees: readonly Prisma.DoctorDegreeCreateManyDoctorInput[];
    readonly specializationIds: readonly string[];
    readonly availability: readonly Prisma.DoctorAvailabilityCreateManyDoctorInput[];
    readonly leaves: readonly Prisma.DoctorLeaveCreateManyDoctorInput[];
  }) {
    return prisma.$transaction(async (transaction) =>
      transaction.doctorProfile.create({
        data: {
          ...input.data,
          degrees: { createMany: { data: [...input.degrees] } },
          specializations: {
            create: input.specializationIds.map((id) => ({ specialization: { connect: { id } } }))
          },
          availability: { createMany: { data: [...input.availability] } },
          leaves: { createMany: { data: [...input.leaves] } }
        },
        include: includeDoctor
      })
    );
  }

  public async provisionWithAccount(input: {
    readonly doctorData: Omit<Prisma.DoctorProfileCreateInput, "user">;
    readonly account:
      | {
          readonly mode: "create";
          readonly username: string;
          readonly email: string;
          readonly phone?: string;
          readonly fullName: string;
          readonly passwordHash: string;
          readonly employeeId?: string;
        }
      | {
          readonly mode: "link";
          readonly userId: string;
          readonly employeeId?: string;
        };
    readonly hospitalId: string;
    readonly degrees: readonly Prisma.DoctorDegreeCreateManyDoctorInput[];
    readonly specializationIds: readonly string[];
    readonly availability: readonly Prisma.DoctorAvailabilityCreateManyDoctorInput[];
    readonly leaves: readonly Prisma.DoctorLeaveCreateManyDoctorInput[];
  }) {
    return prisma.$transaction(async (transaction) => {
      const doctorRole = await transaction.role.findUnique({
        where: { code: ROLE_CODES.DOCTOR }
      });
      if (!doctorRole) throw new Error("Doctor role is not configured");

      const user =
        input.account.mode === "create"
          ? await transaction.user.create({
              data: {
                username: input.account.username,
                email: input.account.email,
                phone: input.account.phone,
                fullName: input.account.fullName,
                passwordHash: input.account.passwordHash
              }
            })
          : await transaction.user.findFirst({
              where: { id: input.account.userId, deletedAt: null }
            });

      if (!user) throw new Error("Linked user was not found");
      if (user.status !== "active") throw new Error("Linked user is not active");

      const activeDoctorProfiles = await transaction.doctorProfile.count({
        where: {
          hospitalId: input.hospitalId,
          userId: user.id,
          active: true,
          deletedAt: null
        }
      });
      if (activeDoctorProfiles > 0) throw new Error("User already has an active doctor profile");

      const membership = await transaction.userHospital.upsert({
        where: { userId_hospitalId: { userId: user.id, hospitalId: input.hospitalId } },
        create: {
          userId: user.id,
          hospitalId: input.hospitalId,
          employeeId: input.account.employeeId
        },
        update: {
          employeeId: input.account.employeeId,
          status: "active"
        }
      });

      await transaction.userHospitalRole.upsert({
        where: {
          userHospitalId_roleId: {
            userHospitalId: membership.id,
            roleId: doctorRole.id
          }
        },
        create: {
          userHospitalId: membership.id,
          roleId: doctorRole.id
        },
        update: {}
      });

      return transaction.doctorProfile.create({
        data: {
          ...input.doctorData,
          user: { connect: { id: user.id } },
          degrees: { createMany: { data: [...input.degrees] } },
          specializations: {
            create: input.specializationIds.map((id) => ({ specialization: { connect: { id } } }))
          },
          availability: { createMany: { data: [...input.availability] } },
          leaves: { createMany: { data: [...input.leaves] } }
        },
        include: includeDoctor
      });
    });
  }

  public async update(
    id: string,
    input: {
      readonly data: Prisma.DoctorProfileUpdateInput;
      readonly degrees?: readonly Prisma.DoctorDegreeCreateManyDoctorInput[];
      readonly specializationIds?: readonly string[];
      readonly availability?: readonly Prisma.DoctorAvailabilityCreateManyDoctorInput[];
      readonly leaves?: readonly Prisma.DoctorLeaveCreateManyDoctorInput[];
    }
  ) {
    return prisma.$transaction(async (transaction) => {
      if (input.degrees) await transaction.doctorDegree.deleteMany({ where: { doctorId: id } });
      if (input.specializationIds)
        await transaction.doctorSpecialization.deleteMany({ where: { doctorId: id } });
      if (input.availability)
        await transaction.doctorAvailability.deleteMany({ where: { doctorId: id } });
      if (input.leaves) await transaction.doctorLeave.deleteMany({ where: { doctorId: id } });
      return transaction.doctorProfile.update({
        where: { id },
        data: {
          ...input.data,
          ...(input.degrees ? { degrees: { createMany: { data: [...input.degrees] } } } : {}),
          ...(input.specializationIds
            ? {
                specializations: {
                  create: input.specializationIds.map((sid) => ({
                    specialization: { connect: { id: sid } }
                  }))
                }
              }
            : {}),
          ...(input.availability
            ? { availability: { createMany: { data: [...input.availability] } } }
            : {}),
          ...(input.leaves ? { leaves: { createMany: { data: [...input.leaves] } } } : {})
        },
        include: includeDoctor
      });
    });
  }

  public softDelete(id: string) {
    return prisma.doctorProfile.update({
      where: { id },
      data: { deletedAt: new Date(), active: false }
    });
  }

  public async stats(hospitalId: string) {
    const [totalDoctors, activeDoctors, inactiveDoctors] = await prisma.$transaction([
      prisma.doctorProfile.count({ where: { hospitalId, deletedAt: null } }),
      prisma.doctorProfile.count({ where: { hospitalId, deletedAt: null, active: true } }),
      prisma.doctorProfile.count({ where: { hospitalId, deletedAt: null, active: false } })
    ]);
    return { totalDoctors, activeDoctors, inactiveDoctors };
  }
}
