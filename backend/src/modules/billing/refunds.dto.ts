import type { PaymentMethod, PaymentStatus, RefundStatus } from "@prisma/client";

export interface CreateRefundDto {
  readonly paymentId: string;
  readonly amount: number;
  readonly reason: string;
  readonly expectedPaymentVersion: number;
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
  readonly sortBy?: "createdAt" | "updatedAt" | "refundNumber";
  readonly sortDirection?: "asc" | "desc";
}

export interface RefundPaymentSnapshotDto {
  readonly id: string;
  readonly pfaId: string;
  readonly invoiceId: string | null;
  readonly paymentNumber: string;
  readonly status: PaymentStatus;
  readonly paymentMethod: PaymentMethod;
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
