export const PFA_API_ENDPOINTS = {
  SEARCH: '/billing/patient-financial-accounts/search',
  DETAIL: (id: string) => `/billing/patient-financial-accounts/${id}`,
  BY_PATIENT: (patientId: string) => `/billing/patient-financial-accounts/patient/${patientId}`,
} as const;

export const PFA_STATUS = {
  ACTIVE: 'ACTIVE',
  ON_HOLD: 'ON_HOLD',
  CLOSED: 'CLOSED',
} as const;

export const PFA_STATUS_LABELS = {
  [PFA_STATUS.ACTIVE]: 'Active',
  [PFA_STATUS.ON_HOLD]: 'On Hold',
  [PFA_STATUS.CLOSED]: 'Closed',
} as const;

export const PFA_SORT_FIELDS = {
  CREATED_AT: 'createdAt',
  UPDATED_AT: 'updatedAt',
  PFA_NUMBER: 'pfaNumber',
  CURRENT_BALANCE: 'currentBalance',
  OUTSTANDING_AMOUNT: 'outstandingAmount',
} as const;

export const PFA_SORT_DIRECTIONS = {
  ASC: 'asc',
  DESC: 'desc',
} as const;

export const PFA_DEFAULT_SEARCH = {
  page: 0,
  size: 10,
  sortBy: PFA_SORT_FIELDS.UPDATED_AT,
  sortDirection: PFA_SORT_DIRECTIONS.DESC,
} as const;
