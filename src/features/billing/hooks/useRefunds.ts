import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createRefund, getRefund, processRefund, searchRefunds } from '../api';
import { REFUND_DEFAULT_SEARCH } from '../constants';
import type { CreateRefundDto, RefundLifecycleActionDto, SearchRefundsDto } from '../types';

export const refundQueryKeys = {
  all: ['billing', 'refunds'] as const,
  lists: () => [...refundQueryKeys.all, 'list'] as const,
  list: (params: SearchRefundsDto) => [...refundQueryKeys.lists(), params] as const,
  details: () => [...refundQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...refundQueryKeys.details(), id] as const,
};

export function normalizeRefundSearchParams(
  params: Partial<SearchRefundsDto> = {}
): SearchRefundsDto {
  return {
    ...REFUND_DEFAULT_SEARCH,
    ...params,
    createdFrom: params.createdFrom?.trim() || undefined,
    createdTo: params.createdTo?.trim() || undefined,
    invoiceId: params.invoiceId?.trim() || undefined,
    paymentId: params.paymentId?.trim() || undefined,
    search: params.search?.trim() || undefined,
    status: params.status || undefined,
  };
}

export function useRefunds(params: Partial<SearchRefundsDto>) {
  const normalizedParams = normalizeRefundSearchParams(params);

  return useQuery({
    queryFn: () => searchRefunds(normalizedParams),
    queryKey: refundQueryKeys.list(normalizedParams),
    retry: 1,
  });
}

export function useRefund(id: string | undefined) {
  return useQuery({
    enabled: Boolean(id),
    queryFn: () => getRefund(id ?? ''),
    queryKey: refundQueryKeys.detail(id ?? ''),
    retry: 1,
  });
}

function useRefundMutationInvalidation() {
  const queryClient = useQueryClient();

  return (id?: string) => {
    void queryClient.invalidateQueries({ queryKey: refundQueryKeys.lists() });
    if (id) {
      void queryClient.invalidateQueries({ queryKey: refundQueryKeys.detail(id) });
    }
  };
}

export function useCreateRefund() {
  const invalidate = useRefundMutationInvalidation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateRefundDto) => createRefund(payload),
    onSuccess: (data) => {
      invalidate(data.id);
      void queryClient.invalidateQueries({
        queryKey: ['billing', 'payments', 'detail', data.paymentId],
      });
      queryClient.setQueryData(refundQueryKeys.detail(data.id), data);
    },
    retry: 0,
  });
}

export function useProcessRefund(id: string) {
  const invalidate = useRefundMutationInvalidation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RefundLifecycleActionDto) => processRefund(id, payload),
    onSuccess: (data) => {
      invalidate(data.id);
      void queryClient.invalidateQueries({
        queryKey: ['billing', 'payments', 'detail', data.paymentId],
      });
      queryClient.setQueryData(refundQueryKeys.detail(data.id), data);
    },
    retry: 0,
  });
}
