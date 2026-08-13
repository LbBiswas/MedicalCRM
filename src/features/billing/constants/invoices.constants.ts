export const INVOICE_API_ENDPOINTS = {
  SEARCH: '/billing/invoices/search',
  CREATE_FROM_CHARGE_SHEET: '/billing/invoices/from-charge-sheet',
  DETAIL: (identifier: string) => `/billing/invoices/${identifier}`,
  CANCEL: (identifier: string) => `/billing/invoices/${identifier}/cancel`,
} as const;

export const INVOICE_STATUS = {
  DRAFT: 'DRAFT',
  PENDING: 'PENDING',
  PARTIALLY_PAID: 'PARTIALLY_PAID',
  PAID: 'PAID',
  CANCELLED: 'CANCELLED',
  PARTIALLY_REFUNDED: 'PARTIALLY_REFUNDED',
  REFUNDED: 'REFUNDED',
} as const;

export const INVOICE_SORT_FIELDS = {
  CREATED_AT: 'createdAt',
  UPDATED_AT: 'updatedAt',
  INVOICE_DATE: 'invoiceDate',
  INVOICE_NUMBER: 'invoiceNumber',
} as const;

export const INVOICE_SORT_DIRECTIONS = {
  ASC: 'asc',
  DESC: 'desc',
} as const;

export const INVOICE_DEFAULT_SEARCH = {
  page: 0,
  size: 20,
  sortBy: INVOICE_SORT_FIELDS.CREATED_AT,
  sortDirection: INVOICE_SORT_DIRECTIONS.DESC,
} as const;
