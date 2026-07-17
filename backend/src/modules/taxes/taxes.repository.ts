import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";

export class TaxesRepository {
  public active(hospitalId?: string) {
    const today = new Date();
    return prisma.tax.findMany({
      where: {
        active: true,
        effectiveFrom: { lte: today },
        OR: [
          { effectiveTo: null },
          { effectiveTo: { gte: today } },
          ...(hospitalId ? [{ hospitalId }, { hospitalId: null }] : [{ hospitalId: null }])
        ]
      },
      orderBy: [{ taxCode: "asc" }, { effectiveFrom: "desc" }]
    });
  }

  public create(data: Prisma.TaxCreateInput) {
    return prisma.tax.create({ data });
  }

  public update(id: string, data: Prisma.TaxUpdateInput) {
    return prisma.tax.update({ where: { id }, data });
  }
}
