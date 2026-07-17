import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";

export class MastersRepository {
  public list(type: string, input: { readonly hospitalId?: string; readonly active?: boolean }) {
    return prisma.commonMaster.findMany({
      where: {
        commonTypeDesc: type,
        active: input.active,
        OR: [{ hospitalId: null }, ...(input.hospitalId ? [{ hospitalId: input.hospitalId }] : [])]
      },
      orderBy: [{ commonSrlNo: "asc" }, { commonDesc: "asc" }]
    });
  }

  public create(type: string, input: Omit<Prisma.CommonMasterCreateInput, "commonTypeDesc">) {
    return prisma.commonMaster.create({ data: { ...input, commonTypeDesc: type } });
  }

  public update(id: string, data: Prisma.CommonMasterUpdateInput) {
    return prisma.commonMaster.update({ where: { id }, data });
  }
}
