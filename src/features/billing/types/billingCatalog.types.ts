export type BillingCatalogStatus =
  'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'ACTIVE' | 'INACTIVE' | 'SUPERSEDED' | 'RETIRED';
export type BillingApprovalStatus =
  'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED' | 'SUPERSEDED';

export interface SearchBillingServicesDto {
  readonly search?: string;
  readonly category?: string;
  readonly status?: BillingCatalogStatus;
  readonly page: number;
  readonly size: number;
  readonly sortBy: 'serviceCode' | 'serviceName' | 'category' | 'createdAt' | 'updatedAt';
  readonly sortDirection: 'asc' | 'desc';
}

export interface CreateBillingServiceDto {
  readonly serviceCode: string;
  readonly serviceName: string;
  readonly category: string;
}

export interface UpdateBillingServiceDto {
  readonly serviceName?: string;
  readonly category?: string;
}

export interface CreateBillingServiceVersionDto {
  readonly price: number;
  readonly unit: string;
  readonly effectiveFrom: string;
  readonly effectiveTo?: string;
}

export interface BillingServiceVersionManagementDto {
  readonly versionNumber: number;
  readonly price: number;
  readonly unit: string;
  readonly approvalStatus: BillingApprovalStatus;
  readonly effectiveFrom: string;
  readonly effectiveTo: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface BillingServiceManagementDto {
  readonly serviceCode: string;
  readonly serviceName: string;
  readonly category: string;
  readonly status: BillingCatalogStatus;
  readonly versionCount: number;
  readonly latestVersion: BillingServiceVersionManagementDto | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
}

export interface BillingServiceDetailDto extends BillingServiceManagementDto {
  readonly versions: readonly BillingServiceVersionManagementDto[];
}

export interface PaginatedBillingServicesDto {
  readonly content: readonly BillingServiceManagementDto[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}

export interface BillingServicePendingApprovalSummaryItemDto {
  readonly category: string;
  readonly pendingApprovalCount: number;
}

export interface BillingServicePendingApprovalSummaryDto {
  readonly items: readonly BillingServicePendingApprovalSummaryItemDto[];
}
