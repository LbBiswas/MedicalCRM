export const BILLING_CATALOG_API_ENDPOINTS = {
  SEARCH: '/billing/services/search',
  PENDING_APPROVAL_SUMMARY: '/billing/services/pending-approval-summary',
  CREATE: '/billing/services',
  DETAIL: (serviceCode: string) => `/billing/services/${serviceCode}`,
  VERSIONS: (serviceCode: string) => `/billing/services/${serviceCode}/versions`,
  VERSION_SUBMIT: (serviceCode: string, versionNumber: number) =>
    `/billing/services/${serviceCode}/versions/${versionNumber}/submit`,
  VERSION_APPROVE: (serviceCode: string, versionNumber: number) =>
    `/billing/services/${serviceCode}/versions/${versionNumber}/approve`,
  VERSION_REJECT: (serviceCode: string, versionNumber: number) =>
    `/billing/services/${serviceCode}/versions/${versionNumber}/reject`,
  VERSION_ACTIVATE: (serviceCode: string, versionNumber: number) =>
    `/billing/services/${serviceCode}/versions/${versionNumber}/activate`,
  VERSION_DEACTIVATE: (serviceCode: string, versionNumber: number) =>
    `/billing/services/${serviceCode}/versions/${versionNumber}/deactivate`,
} as const;

export const BILLING_CATALOG_DEFAULT_SEARCH = {
  page: 0,
  size: 20,
  sortBy: 'serviceName',
  sortDirection: 'asc',
} as const;

export const BILLING_CATALOG_STATUS = {
  DRAFT: 'DRAFT',
  SUBMITTED: 'SUBMITTED',
  APPROVED: 'APPROVED',
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  SUPERSEDED: 'SUPERSEDED',
  RETIRED: 'RETIRED',
} as const;

export const BILLING_APPROVAL_STATUS = {
  DRAFT: 'DRAFT',
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  EXPIRED: 'EXPIRED',
  SUPERSEDED: 'SUPERSEDED',
} as const;
