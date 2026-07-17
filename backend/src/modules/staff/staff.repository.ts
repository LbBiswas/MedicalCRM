import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";

export class StaffRepository {
  public async list(input: {
    readonly hospitalId: string;
    readonly search?: string;
    readonly skip: number;
    readonly take: number;
  }) {
    const where: Prisma.StaffProfileWhereInput = {
      hospitalId: input.hospitalId,
      deletedAt: null,
      ...(input.search
        ? {
            OR: [
              { employeeId: { contains: input.search, mode: "insensitive" } },
              { firstName: { contains: input.search, mode: "insensitive" } },
              { lastName: { contains: input.search, mode: "insensitive" } }
            ]
          }
        : {})
    };
    const [content, totalElements] = await prisma.$transaction([
      prisma.staffProfile.findMany({
        where,
        skip: input.skip,
        take: input.take,
        orderBy: { firstName: "asc" }
      }),
      prisma.staffProfile.count({ where })
    ]);
    return { content, totalElements };
  }

  public create(data: Prisma.StaffProfileCreateInput) {
    return prisma.staffProfile.create({ data });
  }

  public update(id: string, data: Prisma.StaffProfileUpdateInput) {
    return prisma.staffProfile.update({ where: { id }, data });
  }
}
