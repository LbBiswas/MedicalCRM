import type { InvoiceStatus } from "@prisma/client";

export interface InvoiceServiceContext {
  readonly hospitalId: string;
  readonly actorUserId: string;
}

export interface InvoiceSearchFilters {
  readonly hospitalId: string;
  readonly search?: string;
  readonly patientId?: string;
  readonly pfaId?: string;
  readonly status?: InvoiceStatus;
  readonly dateFrom?: Date;
  readonly dateTo?: Date;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "invoiceDate" | "invoiceNumber";
  readonly sortDirection?: "asc" | "desc";
}
