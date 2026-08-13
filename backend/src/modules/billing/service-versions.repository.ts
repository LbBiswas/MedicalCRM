import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import type {
  BillingServiceVersionsRepository,
  BillingServiceVersionLookupRecord
} from "./service-versions.repository.interface";
import type { BillingServiceVersionSearchFilters } from "./service-versions.types";

type TransactionCapableClient = PrismaClient | TransactionClient;

const serviceVersionInclude = {
  service: {
    select: {
      id: true,
      serviceCode: true,
      serviceName: true,
      category: true,
      status: true
    }
  }
} satisfies Prisma.BillingServiceVersionInclude;

export class PrismaBillingServiceVersionsRepository implements BillingServiceVersionsRepository {
  public constructor(private readonly client: TransactionCapableClient = prisma) {}

  public async search(input: BillingServiceVersionSearchFilters): Promise<{
    readonly content: readonly BillingServiceVersionLookupRecord[];
    readonly totalElements: number;
  }> {
    const where: Prisma.BillingServiceVersionWhereInput = {
      approvalStatus: input.approvalStatus,
      service: {
        hospitalId: input.hospitalId,
        deletedAt: null,
        status: input.status,
        category: input.category,
        ...(input.serviceName
          ? { serviceName: { contains: input.serviceName, mode: "insensitive" } }
          : {}),
        ...(input.serviceCode
          ? { serviceCode: { contains: input.serviceCode, mode: "insensitive" } }
          : {}),
        ...(input.search
          ? {
              OR: [
                { serviceName: { contains: input.search, mode: "insensitive" } },
                { serviceCode: { contains: input.search, mode: "insensitive" } }
              ]
            }
          : {})
      }
    };

    const skip = input.page * input.size;
    const orderBy = toOrderBy(input.sortBy, input.sortDirection);
    const findMany = this.client.billingServiceVersion.findMany({
      where,
      include: serviceVersionInclude,
      skip,
      take: input.size,
      orderBy
    });
    const count = this.client.billingServiceVersion.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);

    return { content, totalElements };
  }
}

function toOrderBy(
  sortBy: BillingServiceVersionSearchFilters["sortBy"],
  sortDirection: BillingServiceVersionSearchFilters["sortDirection"]
): Prisma.BillingServiceVersionOrderByWithRelationInput {
  if (sortBy === "serviceName" || sortBy === "serviceCode" || sortBy === "category") {
    return { service: { [sortBy]: sortDirection } };
  }

  return { [sortBy]: sortDirection };
}
