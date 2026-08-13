import type { LEDGER_EVENT_TYPES, LEDGER_SORT_DIRECTIONS, LEDGER_SORT_FIELDS } from '../constants';
import type { PaymentStatus } from './payments.types';

export type LedgerEventType = (typeof LEDGER_EVENT_TYPES)[keyof typeof LEDGER_EVENT_TYPES];
export type LedgerSortField = (typeof LEDGER_SORT_FIELDS)[keyof typeof LEDGER_SORT_FIELDS];
export type LedgerSortDirection =
  (typeof LEDGER_SORT_DIRECTIONS)[keyof typeof LEDGER_SORT_DIRECTIONS];

export interface SearchLedgersDto {
  readonly pfaId?: string;
  readonly paymentId?: string;
  readonly invoiceId?: string;
  readonly sourceAggregate?: string;
  readonly sourceAggregateId?: string;
  readonly eventType?: LedgerEventType;
  readonly correlationId?: string;
  readonly eventFrom?: string;
  readonly eventTo?: string;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: LedgerSortField;
  readonly sortDirection?: LedgerSortDirection;
}

export interface LedgerPfaSnapshotDto {
  readonly id: string;
  readonly pfaNumber: string;
  readonly status: string;
}

export interface LedgerPaymentSnapshotDto {
  readonly id: string;
  readonly paymentNumber: string;
  readonly status: PaymentStatus;
  readonly amount: number;
}

export interface LedgerInvoiceSnapshotDto {
  readonly id: string;
  readonly invoiceNumber: string;
  readonly status: string;
  readonly outstandingAmount: number;
}

export interface LedgerResponseDto {
  readonly id: string;
  readonly hospitalId: string;
  readonly pfaId: string;
  readonly paymentId: string | null;
  readonly invoiceId: string | null;
  readonly sourceAggregate: string;
  readonly sourceAggregateId: string;
  readonly eventType: LedgerEventType;
  readonly eventTimestamp: string;
  readonly amount: number;
  readonly currencyCode: string;
  readonly actorId: string | null;
  readonly correlationId: string | null;
  readonly metadata: Record<string, unknown> | null;
  readonly createdAt: string;
  readonly updatedAt?: string;
  readonly pfa?: LedgerPfaSnapshotDto | null;
  readonly payment?: LedgerPaymentSnapshotDto | null;
  readonly invoice?: LedgerInvoiceSnapshotDto | null;
}

export interface PaginatedLedgersDto {
  readonly content: readonly LedgerResponseDto[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}
