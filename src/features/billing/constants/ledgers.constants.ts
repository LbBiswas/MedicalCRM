export const LEDGER_API_ENDPOINTS = {
  SEARCH: '/billing/ledger',
  DETAIL: (id: string) => `/billing/ledger/${id}`,
} as const;

export const LEDGER_EVENT_TYPES = {
  PAYMENT_CREATED: 'PAYMENT_CREATED',
  PAYMENT_ALLOCATED: 'PAYMENT_ALLOCATED',
  RECEIPT_ISSUED: 'RECEIPT_ISSUED',
  RECEIPT_REPRINTED: 'RECEIPT_REPRINTED',
  REFUND_PROCESSED: 'REFUND_PROCESSED',
} as const;

export const LEDGER_SORT_FIELDS = {
  CREATED_AT: 'createdAt',
  UPDATED_AT: 'updatedAt',
  EVENT_TIMESTAMP: 'eventTimestamp',
  EVENT_TYPE: 'eventType',
} as const;

export const LEDGER_SORT_DIRECTIONS = {
  ASC: 'asc',
  DESC: 'desc',
} as const;

export const LEDGER_DEFAULT_SEARCH = {
  page: 0,
  size: 20,
  sortBy: LEDGER_SORT_FIELDS.EVENT_TIMESTAMP,
  sortDirection: LEDGER_SORT_DIRECTIONS.DESC,
} as const;
