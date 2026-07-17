import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";

export class DepartmentsRepository {
  public async search(input: {
    readonly hospitalId: string;
    readonly search?: string;
    readonly active?: boolean;
    readonly skip: number;
    readonly take: number;
  }) {
    const where: Prisma.DepartmentWhereInput = {
      hospitalId: input.hospitalId,
      deletedAt: null,
      active: input.active,
      ...(input.search
        ? {
            OR: [
              { deptCode: { contains: input.search, mode: "insensitive" } },
              { name: { contains: input.search, mode: "insensitive" } }
            ]
          }
        : {})
    };
    const [content, totalElements] = await prisma.$transaction([
      prisma.department.findMany({
        where,
        skip: input.skip,
        take: input.take,
        orderBy: { name: "asc" }
      }),
      prisma.department.count({ where })
    ]);
    return { content, totalElements };
  }

  public byHospital(hospitalId: string) {
    return prisma.department.findMany({
      where: { hospitalId, deletedAt: null, active: true },
      orderBy: { name: "asc" }
    });
  }

  public findById(hospitalId: string, id: string) {
    return prisma.department.findFirst({ where: { id, hospitalId, deletedAt: null } });
  }

  public create(data: Prisma.DepartmentCreateInput) {
    return prisma.department.create({ data });
  }

  public update(id: string, data: Prisma.DepartmentUpdateInput) {
    return prisma.department.update({ where: { id }, data });
  }

  public softDelete(id: string) {
    return prisma.department.update({
      where: { id },
      data: { deletedAt: new Date(), active: false }
    });
  }
}
