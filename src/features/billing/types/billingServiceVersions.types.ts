export type BillingServiceVersionSortField =
  'serviceName' | 'serviceCode' | 'category' | 'price' | 'effectiveFrom';

export type BillingServiceVersionSortDirection = 'asc' | 'desc';

export interface SearchBillingServiceVersionsDto {
  readonly search?: string;
  readonly serviceName?: string;
  readonly serviceCode?: string;
  readonly category?: string;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: BillingServiceVersionSortField;
  readonly sortDirection?: BillingServiceVersionSortDirection;
}

export interface BillingServiceVersionLookupDto {
  readonly serviceVersionId: string;
  readonly serviceId: string;
  readonly serviceName: string;
  readonly serviceCode: string;
  readonly category: string;
  readonly price: number;
  readonly unit: string;
  readonly approvalStatus: string;
  readonly status: string;
  readonly versionNumber: number;
  readonly effectiveFrom: string;
  readonly effectiveTo: string | null;
}

export interface PaginatedBillingServiceVersionsDto {
  readonly content: readonly BillingServiceVersionLookupDto[];
  readonly page: number;
  readonly pageNumber?: number;
  readonly size: number;
  readonly pageSize?: number;
  readonly totalElements: number;
  readonly totalPages: number;
  readonly first?: boolean;
  readonly last?: boolean;
  readonly hasNext?: boolean;
  readonly hasPrevious?: boolean;
}
