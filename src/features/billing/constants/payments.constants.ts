export const PAYMENT_API_ENDPOINTS = {
  SEARCH: '/billing/payments/search',
  CREATE: '/billing/payments',
  DETAIL: (id: string) => `/billing/payments/${id}`,
  ALLOCATE: (id: string) => `/billing/payments/${id}/allocations`,
} as const;

export const PAYMENT_STATUS = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
} as const;

export const PAYMENT_METHOD = {
  CASH: 'CASH',
  CARD: 'CARD',
  UPI: 'UPI',
  BANK_TRANSFER: 'BANK_TRANSFER',
  INSURANCE: 'INSURANCE',
  CORPORATE: 'CORPORATE',
  ADVANCE: 'ADVANCE',
  OTHER: 'OTHER',
} as const;

export const PAYMENT_SORT_FIELDS = {
  CREATED_AT: 'createdAt',
  UPDATED_AT: 'updatedAt',
  PAYMENT_DATE: 'paymentDate',
  PAYMENT_NUMBER: 'paymentNumber',
} as const;

export const PAYMENT_SORT_DIRECTIONS = {
  ASC: 'asc',
  DESC: 'desc',
} as const;

export const PAYMENT_DEFAULT_SEARCH = {
  page: 0,
  size: 20,
  sortBy: PAYMENT_SORT_FIELDS.CREATED_AT,
  sortDirection: PAYMENT_SORT_DIRECTIONS.DESC,
} as const;
