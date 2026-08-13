import type {
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  REFUND_SORT_DIRECTIONS,
  REFUND_SORT_FIELDS,
  REFUND_STATUS,
} from '../constants';

export type RefundStatus = (typeof REFUND_STATUS)[keyof typeof REFUND_STATUS];
export type RefundSortField = (typeof REFUND_SORT_FIELDS)[keyof typeof REFUND_SORT_FIELDS];
export type RefundSortDirection =
  (typeof REFUND_SORT_DIRECTIONS)[keyof typeof REFUND_SORT_DIRECTIONS];
export type RefundPaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS];
export type RefundPaymentMethod = (typeof PAYMENT_METHOD)[keyof typeof PAYMENT_METHOD];

export interface CreateRefundDto {
  readonly paymentId: string;
  readonly amount: number;
  readonly reason: string;
  readonly expectedPaymentVersion: number;
}

export interface RefundLifecycleActionDto {
  readonly expectedVersion: number;
  readonly reason?: string;
}

export interface SearchRefundsDto {
  readonly search?: string;
  readonly paymentId?: string;
  readonly invoiceId?: string;
  readonly status?: RefundStatus;
  readonly createdFrom?: string;
  readonly createdTo?: string;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: RefundSortField;
  readonly sortDirection?: RefundSortDirection;
}

export interface RefundPaymentSnapshotDto {
  readonly id: string;
  readonly pfaId: string;
  readonly invoiceId: string | null;
  readonly paymentNumber: string;
  readonly status: RefundPaymentStatus;
  readonly paymentMethod: RefundPaymentMethod;
  readonly amount: number;
  readonly availableAllocationAmount: number;
  readonly paymentDate: string;
  readonly version: number;
}

export interface RefundResponseDto {
  readonly id: string;
  readonly paymentId: string;
  readonly invoiceId: string | null;
  readonly pfaId: string;
  readonly refundNumber: string;
  readonly status: RefundStatus;
  readonly amount: number;
  readonly reason: string;
  readonly completedAt: string | null;
  readonly createdBy: string;
  readonly updatedBy: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
  readonly payment: RefundPaymentSnapshotDto;
}

export interface PaginatedRefundsDto {
  readonly content: readonly RefundResponseDto[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}
