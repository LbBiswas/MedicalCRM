import type { PaymentMethod, PaymentStatus, ReceiptStatus } from "@prisma/client";

export interface CreateReceiptDto {
  readonly paymentId: string;
}

export interface ReprintReceiptDto {
  readonly reason?: string;
}

export interface SearchReceiptsDto {
  readonly search?: string;
  readonly paymentId?: string;
  readonly invoiceId?: string;
  readonly status?: ReceiptStatus;
  readonly issuedFrom?: string;
  readonly issuedTo?: string;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "issuedAt" | "receiptNumber";
  readonly sortDirection?: "asc" | "desc";
}

export interface ReceiptPaymentSnapshotDto {
  readonly id: string;
  readonly pfaId: string;
  readonly invoiceId: string | null;
  readonly paymentNumber: string;
  readonly status: PaymentStatus;
  readonly paymentMethod: PaymentMethod;
  readonly amount: number;
  readonly paymentDate: string;
}

export interface ReceiptResponseDto {
  readonly id: string;
  readonly paymentId: string;
  readonly invoiceId: string | null;
  readonly pfaId: string;
  readonly receiptNumber: string;
  readonly status: ReceiptStatus;
  readonly receiptAmount: number;
  readonly issuedBy: string;
  readonly issuedAt: string;
  readonly isReissue: boolean;
  readonly createdAt: string;
  readonly payment: ReceiptPaymentSnapshotDto;
}

export interface PaginatedReceiptsDto {
  readonly content: readonly ReceiptResponseDto[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}
