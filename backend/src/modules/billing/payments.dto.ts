import type { PaymentMethod, PaymentStatus, SettlementStatus } from "@prisma/client";

export interface CreatePaymentDto {
  readonly pfaId: string;
  readonly invoiceId?: string;
  readonly currencyId?: string;
  readonly currencyCode?: string;
  readonly paymentMethod: PaymentMethod;
  readonly amount: number;
  readonly paymentDate?: string;
  readonly externalReference?: string;
}

export interface AllocatePaymentDto {
  readonly invoiceId: string;
  readonly amount: number;
  readonly reason?: string;
  readonly expectedPaymentVersion: number;
  readonly expectedInvoiceVersion: number;
}

export interface SearchPaymentsDto {
  readonly search?: string;
  readonly pfaId?: string;
  readonly invoiceId?: string;
  readonly status?: PaymentStatus;
  readonly paymentMethod?: PaymentMethod;
  readonly dateFrom?: string;
  readonly dateTo?: string;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "paymentDate" | "paymentNumber";
  readonly sortDirection?: "asc" | "desc";
}

export interface PaymentAllocationResponseDto {
  readonly id: string;
  readonly paymentId: string;
  readonly invoiceId: string;
  readonly allocationNumber: string;
  readonly amount: number;
  readonly allocationDate: string;
  readonly reason: string | null;
  readonly createdBy: string;
  readonly createdAt: string;
}

export interface PaymentResponseDto {
  readonly id: string;
  readonly pfaId: string;
  readonly invoiceId: string | null;
  readonly currencyId: string | null;
  readonly currencyCode: string;
  readonly paymentNumber: string;
  readonly status: PaymentStatus;
  readonly paymentMethod: PaymentMethod;
  readonly amount: number;
  readonly availableAllocationAmount: number;
  readonly externalReference: string | null;
  readonly paymentDate: string;
  readonly settlementStatus: SettlementStatus | null;
  readonly completedBy: string | null;
  readonly completedAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
  readonly allocations: readonly PaymentAllocationResponseDto[];
}

export interface PaginatedPaymentsDto {
  readonly content: readonly PaymentResponseDto[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}
