import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  activateBillingServiceVersion,
  approveBillingServiceVersion,
  createBillingService,
  createBillingServiceVersion,
  deactivateBillingServiceVersion,
  getBillingServicePendingApprovalSummary,
  getBillingService,
  rejectBillingServiceVersion,
  searchBillingServices,
  submitBillingServiceVersion,
  updateBillingService,
} from '../api';
import { BILLING_CATALOG_DEFAULT_SEARCH } from '../constants';
import type {
  CreateBillingServiceDto,
  CreateBillingServiceVersionDto,
  SearchBillingServicesDto,
  UpdateBillingServiceDto,
} from '../types';

export const billingCatalogQueryKeys = {
  all: ['billing', 'catalog'] as const,
  lists: () => [...billingCatalogQueryKeys.all, 'list'] as const,
  list: (params: SearchBillingServicesDto) => [...billingCatalogQueryKeys.lists(), params] as const,
  details: () => [...billingCatalogQueryKeys.all, 'detail'] as const,
  detail: (serviceCode: string) => [...billingCatalogQueryKeys.details(), serviceCode] as const,
  pendingApprovalSummary: (categories: readonly string[]) =>
    [...billingCatalogQueryKeys.all, 'pendingApprovalSummary', [...categories].sort()] as const,
};

export function normalizeBillingServiceSearchParams(
  params: Partial<SearchBillingServicesDto> = {}
): SearchBillingServicesDto {
  return {
    ...BILLING_CATALOG_DEFAULT_SEARCH,
    ...params,
    category: params.category?.trim().toUpperCase() || undefined,
    search: params.search?.trim() || undefined,
    status: params.status || undefined,
  };
}

export function useBillingServices(params: Partial<SearchBillingServicesDto>) {
  const normalizedParams = normalizeBillingServiceSearchParams(params);
  return useQuery({
    queryFn: () => searchBillingServices(normalizedParams),
    queryKey: billingCatalogQueryKeys.list(normalizedParams),
    retry: 1,
  });
}

export function useBillingService(serviceCode: string | undefined) {
  return useQuery({
    enabled: Boolean(serviceCode),
    queryFn: () => getBillingService(serviceCode ?? ''),
    queryKey: billingCatalogQueryKeys.detail(serviceCode ?? ''),
    retry: 1,
  });
}

export function useBillingServicePendingApprovalSummary(categories: readonly string[]) {
  const normalizedCategories = categories.map((category) => category.trim().toUpperCase()).filter(Boolean);
  return useQuery({
    enabled: normalizedCategories.length > 0,
    queryFn: () => getBillingServicePendingApprovalSummary(normalizedCategories),
    queryKey: billingCatalogQueryKeys.pendingApprovalSummary(normalizedCategories),
    retry: 1,
  });
}

export function useCreateBillingService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBillingServiceDto) => createBillingService(payload),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: billingCatalogQueryKeys.lists() });
      queryClient.setQueryData(billingCatalogQueryKeys.detail(data.serviceCode), data);
    },
    retry: 0,
  });
}

export function useUpdateBillingService(serviceCode: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateBillingServiceDto) => updateBillingService(serviceCode, payload),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: billingCatalogQueryKeys.lists() });
      queryClient.setQueryData(billingCatalogQueryKeys.detail(data.serviceCode), data);
    },
    retry: 0,
  });
}

export function useCreateBillingServiceVersion(serviceCode: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBillingServiceVersionDto) =>
      createBillingServiceVersion(serviceCode, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: billingCatalogQueryKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: billingCatalogQueryKeys.detail(serviceCode) });
      void queryClient.invalidateQueries({ queryKey: ['billing', 'serviceVersions'] });
    },
    retry: 0,
  });
}

function useBillingServiceVersionLifecycleMutation(
  serviceCode: string,
  mutationFn: (versionNumber: number) => Promise<unknown>
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: billingCatalogQueryKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: billingCatalogQueryKeys.detail(serviceCode) });
      void queryClient.invalidateQueries({ queryKey: ['billing', 'serviceVersions'] });
    },
    retry: 0,
  });
}

export function useSubmitBillingServiceVersion(serviceCode: string) {
  return useBillingServiceVersionLifecycleMutation(serviceCode, (versionNumber) =>
    submitBillingServiceVersion(serviceCode, versionNumber)
  );
}

export function useApproveBillingServiceVersion(serviceCode: string) {
  return useBillingServiceVersionLifecycleMutation(serviceCode, (versionNumber) =>
    approveBillingServiceVersion(serviceCode, versionNumber)
  );
}

export function useRejectBillingServiceVersion(serviceCode: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { readonly versionNumber: number; readonly reason: string }) =>
      rejectBillingServiceVersion(serviceCode, input.versionNumber, input.reason),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: billingCatalogQueryKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: billingCatalogQueryKeys.detail(serviceCode) });
      void queryClient.invalidateQueries({ queryKey: ['billing', 'serviceVersions'] });
    },
    retry: 0,
  });
}

export function useActivateBillingServiceVersion(serviceCode: string) {
  return useBillingServiceVersionLifecycleMutation(serviceCode, (versionNumber) =>
    activateBillingServiceVersion(serviceCode, versionNumber)
  );
}

export function useDeactivateBillingServiceVersion(serviceCode: string) {
  return useBillingServiceVersionLifecycleMutation(serviceCode, (versionNumber) =>
    deactivateBillingServiceVersion(serviceCode, versionNumber)
  );
}
