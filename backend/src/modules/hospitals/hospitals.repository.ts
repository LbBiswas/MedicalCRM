import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";

export class HospitalsRepository {
  public async list(input: {
    readonly search?: string;
    readonly skip: number;
    readonly take: number;
  }) {
    const where: Prisma.HospitalWhereInput = {
      deletedAt: null,
      ...(input.search
        ? {
            OR: [
              { hospitalCode: { contains: input.search, mode: "insensitive" } },
              { name: { contains: input.search, mode: "insensitive" } }
            ]
          }
        : {})
    };
    const [content, totalElements] = await prisma.$transaction([
      prisma.hospital.findMany({
        where,
        skip: input.skip,
        take: input.take,
        orderBy: { createdAt: "desc" }
      }),
      prisma.hospital.count({ where })
    ]);
    return { content, totalElements };
  }

  public findById(id: string) {
    return prisma.hospital.findFirst({ where: { id, deletedAt: null } });
  }

  public create(data: Prisma.HospitalCreateInput) {
    return prisma.hospital.create({ data });
  }

  public update(id: string, data: Prisma.HospitalUpdateInput) {
    return prisma.hospital.update({ where: { id }, data });
  }

  public deactivate(id: string) {
    return prisma.hospital.update({ where: { id }, data: { status: "inactive" } });
  }

  public userHospitals(username: string) {
    return prisma.userHospital.findMany({
      where: {
        status: "active",
        user: { username, deletedAt: null, status: "active" },
        hospital: { deletedAt: null, status: "active" }
      },
      include: { hospital: true, user: true, roles: { include: { role: true } } },
      orderBy: { hospital: { name: "asc" } }
    });
  }
}
