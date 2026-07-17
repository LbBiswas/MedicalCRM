import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";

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
