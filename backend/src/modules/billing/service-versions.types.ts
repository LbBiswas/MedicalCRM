import type { BillingApprovalStatus, BillingCatalogStatus } from "@prisma/client";

export interface BillingServiceVersionSearchFilters {
  readonly hospitalId: string;
  readonly search?: string;
  readonly serviceName?: string;
  readonly serviceCode?: string;
  readonly category?: string;
  readonly approvalStatus: BillingApprovalStatus;
  readonly status: BillingCatalogStatus;
  readonly page: number;
  readonly size: number;
  readonly sortBy: "serviceName" | "serviceCode" | "category" | "price" | "effectiveFrom";
  readonly sortDirection: "asc" | "desc";
}

export interface BillingServiceVersionServiceContext {
  readonly hospitalId: string;
  readonly actorUserId: string;
}
