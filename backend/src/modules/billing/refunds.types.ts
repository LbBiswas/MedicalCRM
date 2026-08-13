import type { RefundStatus } from "@prisma/client";

export interface RefundServiceContext {
  readonly hospitalId: string;
  readonly actorUserId: string;
}

export interface RefundSearchFilters {
  readonly hospitalId: string;
  readonly search?: string;
  readonly paymentId?: string;
  readonly invoiceId?: string;
  readonly status?: RefundStatus;
  readonly createdFrom?: Date;
  readonly createdTo?: Date;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "refundNumber";
  readonly sortDirection?: "asc" | "desc";
}
