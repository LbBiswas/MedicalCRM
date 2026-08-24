import type { Prisma } from "@prisma/client";

export type BillingServiceManagementRecord = Prisma.BillingServiceGetPayload<{
  include: {
    versions: {
      orderBy: { versionNumber: "desc" };
    };
    _count: { select: { versions: true } };
  };
}>;

export type BillingServiceVersionManagementRecord = Prisma.BillingServiceVersionGetPayload<
  Record<string, never>
>;
export type BillingServiceVersionWithServiceRecord = Prisma.BillingServiceVersionGetPayload<{
  include: { service: true };
}>;

export interface BillingCatalogManagementRepository {
  searchServices(input: {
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
  }>;
  countPendingVersionsByCategory(input: {
    readonly hospitalId: string;
    readonly categories: readonly string[];
  }): Promise<readonly { readonly category: string; readonly count: number }[]>;
  findServiceByCode(
    hospitalId: string,
    serviceCode: string
  ): Promise<BillingServiceManagementRecord | null>;
  createService(input: Prisma.BillingServiceCreateInput): Promise<BillingServiceManagementRecord>;
  updateService(
    hospitalId: string,
    serviceCode: string,
    input: Prisma.BillingServiceUpdateInput
  ): Promise<BillingServiceManagementRecord>;
  nextVersionNumber(serviceId: string): Promise<number>;
  createVersion(
    input: Prisma.BillingServiceVersionCreateInput
  ): Promise<BillingServiceVersionManagementRecord>;
  findVersionByServiceCode(
    hospitalId: string,
    serviceCode: string,
    versionNumber: number
  ): Promise<BillingServiceVersionWithServiceRecord | null>;
  findOverlappingApprovedVersion(input: {
    readonly serviceId: string;
    readonly excludeVersionId: string;
    readonly effectiveFrom: Date;
    readonly effectiveTo: Date | null;
  }): Promise<BillingServiceVersionManagementRecord | null>;
  updateVersion(
    versionId: string,
    input: Prisma.BillingServiceVersionUpdateInput
  ): Promise<BillingServiceVersionManagementRecord>;
}
