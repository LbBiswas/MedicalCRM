import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";

export class SpecializationsRepository {
  public async search(input: {
    readonly hospitalId: string;
    readonly departmentId?: string;
    readonly search?: string;
    readonly active?: boolean;
    readonly skip: number;
    readonly take: number;
  }) {
    const where: Prisma.SpecializationWhereInput = {
      hospitalId: input.hospitalId,
      departmentId: input.departmentId,
      active: input.active,
      ...(input.search ? { speciality: { contains: input.search, mode: "insensitive" } } : {})
    };
    const [content, totalElements] = await prisma.$transaction([
      prisma.specialization.findMany({
        where,
        skip: input.skip,
        take: input.take,
        orderBy: { speciality: "asc" },
        include: { department: true }
      }),
      prisma.specialization.count({ where })
    ]);
    return { content, totalElements };
  }

  public create(data: Prisma.SpecializationCreateInput) {
    return prisma.specialization.create({ data, include: { department: true } });
  }

  public update(id: string, data: Prisma.SpecializationUpdateInput) {
    return prisma.specialization.update({ where: { id }, data, include: { department: true } });
  }
}
