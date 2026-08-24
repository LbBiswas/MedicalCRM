import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";
import type {
  BillingCatalogManagementRepository,
  BillingServiceManagementRecord,
  BillingServiceVersionManagementRecord,
  BillingServiceVersionWithServiceRecord
} from "./catalog-management.repository.interface";

type TransactionCapableClient = PrismaClient | TransactionClient;

const serviceInclude = {
  versions: {
    orderBy: { versionNumber: "desc" as const }
  },
  _count: { select: { versions: true } }
} satisfies Prisma.BillingServiceInclude;

export class PrismaBillingCatalogManagementRepository implements BillingCatalogManagementRepository {
  public constructor(private readonly client: TransactionCapableClient = prisma) {}

  public async searchServices(input: {
    readonly hospitalId: string;
    readonly search?: string;
    readonly category?: string;
    readonly status?: string;
    readonly page: number;
    readonly size: number;
    readonly sortBy: string;
    readonly sortDirection: "asc" | "desc";
  }): Promise<{
    readonly content: readonly BillingServiceManagementRecord[];
    readonly totalElements: number;
  }> {
    const where: Prisma.BillingServiceWhereInput = {
      hospitalId: input.hospitalId,
      deletedAt: null,
      ...(input.category ? { category: input.category } : {}),
      ...(input.status ? { status: input.status as never } : {}),
      ...(input.search
        ? {
            OR: [
              { serviceCode: { contains: input.search, mode: "insensitive" } },
              { serviceName: { contains: input.search, mode: "insensitive" } },
              { category: { contains: input.search, mode: "insensitive" } }
            ]
          }
        : {})
    };
    const orderBy: Prisma.BillingServiceOrderByWithRelationInput = {
      [input.sortBy]: input.sortDirection
    };
    const findMany = this.client.billingService.findMany({
      where,
      include: serviceInclude,
      skip: input.page * input.size,
      take: input.size,
      orderBy
    });
    const count = this.client.billingService.count({ where });
    const [content, totalElements] =
      "$transaction" in this.client
        ? await this.client.$transaction([findMany, count])
        : await Promise.all([findMany, count]);
    return { content, totalElements };
  }

  public async countPendingVersionsByCategory(input: {
    readonly hospitalId: string;
    readonly categories: readonly string[];
  }): Promise<readonly { readonly category: string; readonly count: number }[]> {
    if (input.categories.length === 0) return [];
    return Promise.all(
      input.categories.map(async (category) => ({
        category,
        count: await this.client.billingServiceVersion.count({
          where: {
            approvalStatus: "PENDING",
            service: {
              hospitalId: input.hospitalId,
              deletedAt: null,
              category
            }
          }
        })
      }))
    );
  }

  public findServiceByCode(
    hospitalId: string,
    serviceCode: string
  ): Promise<BillingServiceManagementRecord | null> {
    return this.client.billingService.findFirst({
      where: { hospitalId, serviceCode, deletedAt: null },
      include: serviceInclude
    });
  }

  public createService(
    input: Prisma.BillingServiceCreateInput
  ): Promise<BillingServiceManagementRecord> {
    return this.client.billingService.create({ data: input, include: serviceInclude });
  }

  public updateService(
    hospitalId: string,
    serviceCode: string,
    input: Prisma.BillingServiceUpdateInput
  ): Promise<BillingServiceManagementRecord> {
    return this.client.billingService.update({
      where: { hospitalId_serviceCode: { hospitalId, serviceCode } },
      data: input,
      include: serviceInclude
    });
  }

  public async nextVersionNumber(serviceId: string): Promise<number> {
    const latest = await this.client.billingServiceVersion.findFirst({
      where: { serviceId },
      orderBy: { versionNumber: "desc" },
      select: { versionNumber: true }
    });
    return (latest?.versionNumber ?? 0) + 1;
  }

  public createVersion(
    input: Prisma.BillingServiceVersionCreateInput
  ): Promise<BillingServiceVersionManagementRecord> {
    return this.client.billingServiceVersion.create({ data: input });
  }

  public findVersionByServiceCode(
    hospitalId: string,
    serviceCode: string,
    versionNumber: number
  ): Promise<BillingServiceVersionWithServiceRecord | null> {
    return this.client.billingServiceVersion.findFirst({
      where: {
        versionNumber,
        service: { hospitalId, serviceCode, deletedAt: null }
      },
      include: { service: true }
    });
  }

  public findOverlappingApprovedVersion(input: {
    readonly serviceId: string;
    readonly excludeVersionId: string;
    readonly effectiveFrom: Date;
    readonly effectiveTo: Date | null;
  }): Promise<BillingServiceVersionManagementRecord | null> {
    const upperBound = input.effectiveTo ?? new Date("9999-12-31T23:59:59.999Z");
    return this.client.billingServiceVersion.findFirst({
      where: {
        serviceId: input.serviceId,
        id: { not: input.excludeVersionId },
        approvalStatus: "APPROVED",
        effectiveFrom: { lte: upperBound },
        OR: [{ effectiveTo: null }, { effectiveTo: { gte: input.effectiveFrom } }]
      },
      orderBy: { versionNumber: "desc" }
    });
  }

  public updateVersion(
    versionId: string,
    input: Prisma.BillingServiceVersionUpdateInput
  ): Promise<BillingServiceVersionManagementRecord> {
    return this.client.billingServiceVersion.update({
      where: { id: versionId },
      data: input
    });
  }
}
