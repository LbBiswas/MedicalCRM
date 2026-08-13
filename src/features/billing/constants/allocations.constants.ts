export const ALLOCATION_API_ENDPOINTS = {
  LIST: '/billing/allocations',
  CREATE: '/billing/allocations',
  DETAIL: (id: string) => `/billing/allocations/${id}`,
  CREATE_FOR_PAYMENT: (paymentId: string) => `/billing/payments/${paymentId}/allocations`,
} as const;

export const ALLOCATION_STATUS = {
  APPLIED: 'APPLIED',
  CANCELLED: 'CANCELLED',
  REVERSED: 'REVERSED',
} as const;

export const ALLOCATION_SORT_FIELDS = {
  CREATED_AT: 'createdAt',
  UPDATED_AT: 'updatedAt',
  ALLOCATION_DATE: 'allocationDate',
  ALLOCATION_NUMBER: 'allocationNumber',
} as const;

export const ALLOCATION_SORT_DIRECTIONS = {
  ASC: 'asc',
  DESC: 'desc',
} as const;

export const ALLOCATION_DEFAULT_SEARCH = {
  page: 0,
  size: 20,
  sortBy: ALLOCATION_SORT_FIELDS.CREATED_AT,
  sortDirection: ALLOCATION_SORT_DIRECTIONS.DESC,
} as const;
