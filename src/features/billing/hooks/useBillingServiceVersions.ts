import { useQuery } from '@tanstack/react-query';
import { searchBillingServiceVersions } from '../api';
import { BILLING_SERVICE_VERSION_DEFAULT_SEARCH } from '../constants';
import type { SearchBillingServiceVersionsDto } from '../types';

export const billingServiceVersionQueryKeys = {
  all: ['billing', 'serviceVersions'] as const,
  lists: () => [...billingServiceVersionQueryKeys.all, 'list'] as const,
  list: (params: SearchBillingServiceVersionsDto) =>
    [...billingServiceVersionQueryKeys.lists(), params] as const,
};

export function normalizeBillingServiceVersionSearchParams(
  params: Partial<SearchBillingServiceVersionsDto> = {}
): SearchBillingServiceVersionsDto {
  return {
    ...BILLING_SERVICE_VERSION_DEFAULT_SEARCH,
    ...params,
    category: params.category?.trim() || undefined,
    search: params.search?.trim() || undefined,
    serviceCode: params.serviceCode?.trim() || undefined,
    serviceName: params.serviceName?.trim() || undefined,
  };
}

export function useBillingServiceVersions(
  params: Partial<SearchBillingServiceVersionsDto>,
  enabled = true
) {
  const normalizedParams = normalizeBillingServiceVersionSearchParams(params);

  return useQuery({
    enabled,
    queryFn: () => searchBillingServiceVersions(normalizedParams),
    queryKey: billingServiceVersionQueryKeys.list(normalizedParams),
    retry: 1,
  });
}
