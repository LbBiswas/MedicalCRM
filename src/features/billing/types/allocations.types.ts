import type {
  ALLOCATION_SORT_DIRECTIONS,
  ALLOCATION_SORT_FIELDS,
  ALLOCATION_STATUS,
} from '../constants';

export type AllocationStatus = (typeof ALLOCATION_STATUS)[keyof typeof ALLOCATION_STATUS];
export type AllocationSortField =
  (typeof ALLOCATION_SORT_FIELDS)[keyof typeof ALLOCATION_SORT_FIELDS];
export type AllocationSortDirection =
  (typeof ALLOCATION_SORT_DIRECTIONS)[keyof typeof ALLOCATION_SORT_DIRECTIONS];

export interface SearchAllocationsDto {
  readonly paymentId?: string;
  readonly invoiceId?: string;
  readonly status?: AllocationStatus;
  readonly dateFrom?: string;
  readonly dateTo?: string;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: AllocationSortField;
  readonly sortDirection?: AllocationSortDirection;
}

export interface CreateAllocationDto {
  readonly paymentId: string;
  readonly invoiceId: string;
  readonly amount: number;
  readonly reason?: string;
  readonly expectedPaymentVersion: number;
  readonly expectedInvoiceVersion: number;
}

export interface AllocationPaymentSummaryDto {
  readonly id: string;
  readonly paymentNumber: string;
  readonly pfaId: string;
  readonly status: string;
  readonly amount: number;
}

export interface AllocationInvoiceSummaryDto {
  readonly id: string;
  readonly invoiceNumber: string;
  readonly status: string;
  readonly outstandingAmount: number;
}

export interface AllocationResponseDto {
  readonly id: string;
  readonly paymentId: string;
  readonly invoiceId: string;
  readonly allocationNumber: string;
  readonly status?: AllocationStatus;
  readonly amount: number;
  readonly allocationDate: string;
  readonly reason: string | null;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly payment: AllocationPaymentSummaryDto;
  readonly invoice: AllocationInvoiceSummaryDto;
}

export interface PaginatedAllocationsDto {
  readonly content: readonly AllocationResponseDto[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}
