import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";

export class UsersRepository {
  public async list(input: {
    readonly hospitalId: string;
    readonly search?: string;
    readonly skip: number;
    readonly take: number;
  }) {
    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      memberships: { some: { hospitalId: input.hospitalId, status: "active" } },
      ...(input.search
        ? {
            OR: [
              { username: { contains: input.search, mode: "insensitive" } },
              { email: { contains: input.search, mode: "insensitive" } },
              { fullName: { contains: input.search, mode: "insensitive" } }
            ]
          }
        : {})
    };
    const [content, totalElements] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        skip: input.skip,
        take: input.take,
        orderBy: { createdAt: "desc" },
        include: {
          memberships: { include: { hospital: true, roles: { include: { role: true } } } }
        }
      }),
      prisma.user.count({ where })
    ]);
    return { content, totalElements };
  }

  public findById(id: string) {
    return prisma.user.findFirst({
      where: { id, deletedAt: null },
      include: { memberships: { include: { hospital: true, roles: { include: { role: true } } } } }
    });
  }

  public async create(input: {
    readonly username: string;
    readonly email: string;
    readonly phone?: string;
    readonly fullName: string;
    readonly passwordHash: string;
    readonly hospitalId: string;
    readonly employeeId?: string;
    readonly roleIds: readonly string[];
  }) {
    return prisma.$transaction(async (transaction) => {
      const user = await transaction.user.create({
        data: {
          username: input.username,
          email: input.email,
          phone: input.phone,
          fullName: input.fullName,
          passwordHash: input.passwordHash
        }
      });
      const membership = await transaction.userHospital.create({
        data: { userId: user.id, hospitalId: input.hospitalId, employeeId: input.employeeId }
      });
      await transaction.userHospitalRole.createMany({
        data: input.roleIds.map((roleId) => ({ userHospitalId: membership.id, roleId }))
      });
      return user;
    });
  }

  public update(
    id: string,
    data: {
      readonly email?: string;
      readonly phone?: string;
      readonly fullName?: string;
      readonly status?: string;
    }
  ) {
    return prisma.user.update({ where: { id }, data });
  }

  public softDelete(id: string) {
    return prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), status: "inactive" }
    });
  }

  public setStatus(id: string, status: string) {
    return prisma.user.update({ where: { id }, data: { status } });
  }

  public async assignHospitalRoles(
    userId: string,
    input: {
      readonly hospitalId: string;
      readonly employeeId?: string;
      readonly roleIds: readonly string[];
    }
  ) {
    await prisma.$transaction(async (transaction) => {
      const membership = await transaction.userHospital.upsert({
        where: { userId_hospitalId: { userId, hospitalId: input.hospitalId } },
        create: { userId, hospitalId: input.hospitalId, employeeId: input.employeeId },
        update: { employeeId: input.employeeId, status: "active" }
      });
      await transaction.userHospitalRole.deleteMany({ where: { userHospitalId: membership.id } });
      await transaction.userHospitalRole.createMany({
        data: input.roleIds.map((roleId) => ({ userHospitalId: membership.id, roleId }))
      });
    });
  }
}
