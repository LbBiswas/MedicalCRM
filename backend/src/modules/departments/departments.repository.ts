import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";

export class DepartmentsRepository {
  public async search(input: {
    readonly hospitalId: string;
    readonly search?: string;
    readonly active?: boolean;
    readonly skip: number;
    readonly take: number;
    readonly sortBy?: "name" | "deptCode" | "code" | "createdAt";
    readonly sortDirection?: "asc" | "desc";
  }) {
    const orderField = input.sortBy === "code" ? "deptCode" : (input.sortBy ?? "name");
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
        orderBy: { [orderField]: input.sortDirection ?? "asc" }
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

  public findByCode(hospitalId: string, deptCode: string) {
    return prisma.department.findFirst({ where: { hospitalId, deptCode, deletedAt: null } });
  }

  public findByName(hospitalId: string, name: string) {
    return prisma.department.findFirst({ where: { hospitalId, name, deletedAt: null } });
  }

  public countDoctorReferences(hospitalId: string, id: string) {
    return prisma.doctorProfile.count({ where: { hospitalId, departmentId: id, deletedAt: null } });
  }

  public create(data: Prisma.DepartmentCreateInput) {
    return prisma.department.create({ data });
  }

  public update(hospitalId: string, id: string, data: Prisma.DepartmentUpdateInput) {
    return prisma.department.update({ where: { id, hospitalId }, data });
  }

  public softDelete(hospitalId: string, id: string) {
    return prisma.department.update({
      where: { id, hospitalId },
      data: { deletedAt: new Date(), active: false }
    });
  }
}
