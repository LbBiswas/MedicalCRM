export const BILLING_SERVICE_VERSION_API_ENDPOINTS = {
  SEARCH: '/billing/service-versions/search',
} as const;

export const BILLING_SERVICE_VERSION_SORT_FIELDS = {
  SERVICE_NAME: 'serviceName',
  SERVICE_CODE: 'serviceCode',
  CATEGORY: 'category',
  PRICE: 'price',
  EFFECTIVE_FROM: 'effectiveFrom',
} as const;

export const BILLING_SERVICE_VERSION_SORT_DIRECTIONS = {
  ASC: 'asc',
  DESC: 'desc',
} as const;

export const BILLING_SERVICE_VERSION_DEFAULT_SEARCH = {
  page: 0,
  size: 20,
  sortBy: BILLING_SERVICE_VERSION_SORT_FIELDS.SERVICE_NAME,
  sortDirection: BILLING_SERVICE_VERSION_SORT_DIRECTIONS.ASC,
} as const;
