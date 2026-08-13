export const CHARGE_SHEET_API_ENDPOINTS = {
  SEARCH: '/billing/charge-sheets/search',
  CREATE: '/billing/charge-sheets',
  DETAIL: (id: string) => `/billing/charge-sheets/${id}`,
  UPDATE: (id: string) => `/billing/charge-sheets/${id}`,
  SUBMIT: (id: string) => `/billing/charge-sheets/${id}/submit`,
  VERIFY: (id: string) => `/billing/charge-sheets/${id}/verify`,
  POST: (id: string) => `/billing/charge-sheets/${id}/post`,
  DELETE: (id: string) => `/billing/charge-sheets/${id}`,
} as const;

export const CHARGE_SHEET_STATUS = {
  DRAFT: 'DRAFT',
  SUBMITTED: 'SUBMITTED',
  VERIFIED: 'VERIFIED',
  POSTED: 'POSTED',
  CANCELLED: 'CANCELLED',
  ARCHIVED: 'ARCHIVED',
} as const;

export const CHARGE_SHEET_SOURCE_MODULE = {
  APPOINTMENT: 'APPOINTMENT',
  LABORATORY: 'LABORATORY',
  PHARMACY: 'PHARMACY',
  IPD: 'IPD',
  PROCEDURE: 'PROCEDURE',
  RADIOLOGY: 'RADIOLOGY',
  EMERGENCY: 'EMERGENCY',
  MANUAL: 'MANUAL',
  OTHER: 'OTHER',
} as const;

export const CHARGE_SHEET_SORT_FIELDS = {
  CREATED_AT: 'createdAt',
  UPDATED_AT: 'updatedAt',
  CHARGE_SHEET_NUMBER: 'chargeSheetNumber',
} as const;

export const CHARGE_SHEET_SORT_DIRECTIONS = {
  ASC: 'asc',
  DESC: 'desc',
} as const;

export const CHARGE_SHEET_DEFAULT_SEARCH = {
  page: 0,
  size: 20,
  sortBy: CHARGE_SHEET_SORT_FIELDS.CREATED_AT,
  sortDirection: CHARGE_SHEET_SORT_DIRECTIONS.DESC,
} as const;

export const CHARGE_SHEET_MAX_ITEMS = 100;

export const CHARGE_SHEET_UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
