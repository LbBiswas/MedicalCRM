import type { BillingApprovalStatus, BillingCatalogStatus } from "@prisma/client";

export interface SearchBillingServiceVersionsDto {
  readonly search?: string;
  readonly serviceName?: string;
  readonly serviceCode?: string;
  readonly category?: string;
  readonly approvalStatus?: BillingApprovalStatus;
  readonly status?: BillingCatalogStatus;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "serviceName" | "serviceCode" | "category" | "price" | "effectiveFrom";
  readonly sortDirection?: "asc" | "desc";
}

export interface BillingServiceVersionLookupDto {
  readonly serviceVersionId: string;
  readonly serviceId: string;
  readonly serviceName: string;
  readonly serviceCode: string;
  readonly category: string;
  readonly price: number;
  readonly unit: string;
  readonly approvalStatus: BillingApprovalStatus;
  readonly status: BillingCatalogStatus;
  readonly versionNumber: number;
  readonly effectiveFrom: string;
  readonly effectiveTo: string | null;
}

export interface PaginatedBillingServiceVersionsDto {
  readonly content: readonly BillingServiceVersionLookupDto[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}
