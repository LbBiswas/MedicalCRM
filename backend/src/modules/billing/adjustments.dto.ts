import type { AdjustmentStatus, FinancialTransactionType } from "@prisma/client";

export interface CreateAdjustmentDto {
  readonly originalTransactionId: string;
  readonly amount: number;
  readonly reason: string;
}

export interface SearchAdjustmentsDto {
  readonly search?: string;
  readonly originalTransactionId?: string;
  readonly status?: AdjustmentStatus;
  readonly createdFrom?: string;
  readonly createdTo?: string;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "adjustmentNumber";
  readonly sortDirection?: "asc" | "desc";
}

export interface AdjustmentTransactionSnapshotDto {
  readonly id: string;
  readonly pfaId: string;
  readonly transactionNumber: string;
  readonly transactionType: FinancialTransactionType;
  readonly amount: number;
  readonly transactionDate: string;
}

export interface AdjustmentResponseDto {
  readonly id: string;
  readonly originalTransactionId: string;
  readonly pfaId: string;
  readonly adjustmentNumber: string;
  readonly status: AdjustmentStatus;
  readonly amount: number;
  readonly reason: string;
  readonly appliedAt: string | null;
  readonly createdBy: string;
  readonly updatedBy: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
  readonly originalTransaction: AdjustmentTransactionSnapshotDto;
}

export interface PaginatedAdjustmentsDto {
  readonly content: readonly AdjustmentResponseDto[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}
