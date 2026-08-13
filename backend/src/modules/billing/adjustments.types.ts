import type { AdjustmentStatus } from "@prisma/client";

export interface AdjustmentServiceContext {
  readonly hospitalId: string;
  readonly actorUserId: string;
}

export interface AdjustmentSearchFilters {
  readonly hospitalId: string;
  readonly search?: string;
  readonly originalTransactionId?: string;
  readonly status?: AdjustmentStatus;
  readonly createdFrom?: Date;
  readonly createdTo?: Date;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "adjustmentNumber";
  readonly sortDirection?: "asc" | "desc";
}
