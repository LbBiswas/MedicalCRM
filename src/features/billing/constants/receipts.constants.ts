export const RECEIPT_API_ENDPOINTS = {
  SEARCH: '/billing/receipts/search',
  CREATE: '/billing/receipts',
  DETAIL: (id: string) => `/billing/receipts/${id}`,
  REPRINT: (id: string) => `/billing/receipts/${id}/reprint`,
} as const;

export const RECEIPT_STATUS = {
  ISSUED: 'ISSUED',
  CANCELLED: 'CANCELLED',
  REISSUED_COPY: 'REISSUED_COPY',
} as const;

export const RECEIPT_SORT_FIELDS = {
  CREATED_AT: 'createdAt',
  ISSUED_AT: 'issuedAt',
  RECEIPT_NUMBER: 'receiptNumber',
} as const;

export const RECEIPT_SORT_DIRECTIONS = {
  ASC: 'asc',
  DESC: 'desc',
} as const;

export const RECEIPT_DEFAULT_SEARCH = {
  page: 0,
  size: 20,
  sortBy: RECEIPT_SORT_FIELDS.CREATED_AT,
  sortDirection: RECEIPT_SORT_DIRECTIONS.DESC,
} as const;
