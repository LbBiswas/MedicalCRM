export const PENDING_CHARGES_API_ENDPOINTS = {
  BY_PFA: (pfaIdentifier: string) =>
    `/billing/patient-financial-accounts/${encodeURIComponent(pfaIdentifier)}/pending-charges`,
} as const;

export const PENDING_CHARGES_DEFAULT_QUERY = {
  groupBy: 'department',
  sortBy: 'date',
  sortDirection: 'desc',
  page: 0,
  pageSize: 20,
} as const;
