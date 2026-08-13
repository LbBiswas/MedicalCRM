export const REFUND_API_ENDPOINTS = {
  SEARCH: '/billing/refunds/search',
  CREATE: '/billing/refunds',
  DETAIL: (id: string) => `/billing/refunds/${id}`,
  PROCESS: (id: string) => `/billing/refunds/${id}/process`,
} as const;

export const REFUND_STATUS = {
  REQUESTED: 'REQUESTED',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
} as const;

export const REFUND_SORT_FIELDS = {
  CREATED_AT: 'createdAt',
  UPDATED_AT: 'updatedAt',
  REFUND_NUMBER: 'refundNumber',
} as const;

export const REFUND_SORT_DIRECTIONS = {
  ASC: 'asc',
  DESC: 'desc',
} as const;

export const REFUND_DEFAULT_SEARCH = {
  page: 0,
  size: 20,
  sortBy: REFUND_SORT_FIELDS.CREATED_AT,
  sortDirection: REFUND_SORT_DIRECTIONS.DESC,
} as const;
