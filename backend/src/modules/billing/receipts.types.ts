import type { ReceiptStatus } from "@prisma/client";

export interface ReceiptServiceContext {
  readonly hospitalId: string;
  readonly actorUserId: string;
}

export interface ReceiptSearchFilters {
  readonly hospitalId: string;
  readonly search?: string;
  readonly paymentId?: string;
  readonly invoiceId?: string;
  readonly status?: ReceiptStatus;
  readonly issuedFrom?: Date;
  readonly issuedTo?: Date;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "issuedAt" | "receiptNumber";
  readonly sortDirection?: "asc" | "desc";
}
