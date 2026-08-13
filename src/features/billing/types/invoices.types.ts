import type { INVOICE_SORT_DIRECTIONS, INVOICE_SORT_FIELDS, INVOICE_STATUS } from '../constants';

export type InvoiceStatus = (typeof INVOICE_STATUS)[keyof typeof INVOICE_STATUS];
export type InvoiceSortField = (typeof INVOICE_SORT_FIELDS)[keyof typeof INVOICE_SORT_FIELDS];
export type InvoiceSortDirection =
  (typeof INVOICE_SORT_DIRECTIONS)[keyof typeof INVOICE_SORT_DIRECTIONS];

export interface SearchInvoicesDto {
  readonly search?: string;
  readonly patientId?: string;
  readonly pfaId?: string;
  readonly status?: InvoiceStatus;
  readonly dateFrom?: string;
  readonly dateTo?: string;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: InvoiceSortField;
  readonly sortDirection?: InvoiceSortDirection;
}

export interface CreateInvoiceFromChargeSheetDto {
  readonly chargeSheetId: string;
}

export interface InvoiceActionDto {
  readonly expectedVersion: number;
  readonly reason?: string;
}

export interface InvoicePatientDto {
  readonly id: string;
  readonly patientId: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly phone: string | null;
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
  readonly patient: InvoicePatientDto | null;
  readonly lines: readonly InvoiceLineResponseDto[];
}

export interface PaginatedInvoicesDto {
  readonly content: readonly InvoiceResponseDto[];
  readonly page: number;
  readonly pageNumber: number;
  readonly size: number;
  readonly pageSize: number;
  readonly totalElements: number;
  readonly totalPages: number;
  readonly first: boolean;
  readonly last: boolean;
  readonly hasNext: boolean;
  readonly hasPrevious: boolean;
}
