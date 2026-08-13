import type { InvoiceStatus } from "@prisma/client";

export interface CreateInvoiceFromChargeSheetDto {
  readonly chargeSheetId: string;
}

export interface InvoiceActionDto {
  readonly expectedVersion: number;
  readonly reason?: string;
}

export interface SearchInvoicesDto {
  readonly search?: string;
  readonly patientId?: string;
  readonly pfaId?: string;
  readonly status?: InvoiceStatus;
  readonly dateFrom?: string;
  readonly dateTo?: string;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "invoiceDate" | "invoiceNumber";
  readonly sortDirection?: "asc" | "desc";
}

export interface InvoicePatientDto {
  readonly id: string;
  readonly patientId: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly phone: string;
}

export interface InvoiceLineResponseDto {
  readonly id: string;
  readonly chargeId: string;
  readonly lineNumber: number;
  readonly serviceSnapshot: unknown;
  readonly quantity: number;
  readonly lineAmount: number;
  readonly discountAmount: number;
  readonly taxAmount: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface InvoiceResponseDto {
  readonly id: string;
  readonly invoiceNumber: string;
  readonly pfaId: string;
  readonly patientId: string;
  readonly status: InvoiceStatus;
  readonly invoiceDate: string;
  readonly grossAmount: number;
  readonly discountAmount: number;
  readonly taxAmount: number;
  readonly netPayableAmount: number;
  readonly paidAmount: number;
  readonly outstandingAmount: number;
  readonly finalizedBy: string | null;
  readonly finalizedAt: string | null;
  readonly cancellationReason: string | null;
  readonly cancelledBy: string | null;
  readonly cancelledAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
  readonly patient: InvoicePatientDto;
  readonly lines: readonly InvoiceLineResponseDto[];
}

export interface PaginatedInvoicesDto {
  readonly content: readonly InvoiceResponseDto[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}
