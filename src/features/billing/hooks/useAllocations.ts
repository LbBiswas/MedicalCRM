import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createAllocation, getAllocation, searchAllocations } from '../api';
import { ALLOCATION_DEFAULT_SEARCH } from '../constants';
import type { CreateAllocationDto, SearchAllocationsDto } from '../types';

export const allocationQueryKeys = {
  all: ['billing', 'allocations'] as const,
  lists: () => [...allocationQueryKeys.all, 'list'] as const,
  list: (params: SearchAllocationsDto) => [...allocationQueryKeys.lists(), params] as const,
  details: () => [...allocationQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...allocationQueryKeys.details(), id] as const,
};

export function normalizeAllocationSearchParams(
  params: Partial<SearchAllocationsDto> = {}
): SearchAllocationsDto {
  return {
    ...ALLOCATION_DEFAULT_SEARCH,
    ...params,
    dateFrom: params.dateFrom?.trim() || undefined,
    dateTo: params.dateTo?.trim() || undefined,
    invoiceId: params.invoiceId?.trim() || undefined,
    paymentId: params.paymentId?.trim() || undefined,
    status: params.status || undefined,
  };
}

export function useAllocations(params: Partial<SearchAllocationsDto>) {
  const normalizedParams = normalizeAllocationSearchParams(params);

  return useQuery({
    queryFn: () => searchAllocations(normalizedParams),
    queryKey: allocationQueryKeys.list(normalizedParams),
    retry: 1,
  });
}

export function useAllocation(id: string | undefined) {
  return useQuery({
    enabled: Boolean(id),
    queryFn: () => getAllocation(id ?? ''),
    queryKey: allocationQueryKeys.detail(id ?? ''),
    retry: 1,
  });
}

export function useCreateAllocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateAllocationDto) => createAllocation(payload),
    onSuccess: (payment) => {
      void queryClient.invalidateQueries({ queryKey: allocationQueryKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: ['billing', 'payments'] });
      void queryClient.invalidateQueries({ queryKey: ['billing', 'invoices'] });
      queryClient.setQueryData(['billing', 'payments', 'detail', payment.id], payment);
    },
    retry: 0,
  });
}
