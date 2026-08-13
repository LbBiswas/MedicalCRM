import type { PaymentMethod, PaymentStatus } from "@prisma/client";

export interface PaymentServiceContext {
  readonly hospitalId: string;
  readonly actorUserId: string;
}

export interface PaymentSearchFilters {
  readonly hospitalId: string;
  readonly search?: string;
  readonly pfaId?: string;
  readonly invoiceId?: string;
  readonly status?: PaymentStatus;
  readonly paymentMethod?: PaymentMethod;
  readonly dateFrom?: Date;
  readonly dateTo?: Date;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "paymentDate" | "paymentNumber";
  readonly sortDirection?: "asc" | "desc";
}
