import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { allocatePayment, createPayment, getPayment, searchPayments } from '../api';
import { PAYMENT_DEFAULT_SEARCH } from '../constants';
import type { AllocatePaymentDto, CreatePaymentDto, SearchPaymentsDto } from '../types';

export const paymentQueryKeys = {
  all: ['billing', 'payments'] as const,
  lists: () => [...paymentQueryKeys.all, 'list'] as const,
  list: (params: SearchPaymentsDto) => [...paymentQueryKeys.lists(), params] as const,
  details: () => [...paymentQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...paymentQueryKeys.details(), id] as const,
};

export function normalizePaymentSearchParams(
  params: Partial<SearchPaymentsDto> = {}
): SearchPaymentsDto {
  return {
    ...PAYMENT_DEFAULT_SEARCH,
    ...params,
    dateFrom: params.dateFrom?.trim() || undefined,
    dateTo: params.dateTo?.trim() || undefined,
    invoiceId: params.invoiceId?.trim() || undefined,
    pfaId: params.pfaId?.trim() || undefined,
    search: params.search?.trim() || undefined,
    paymentMethod: params.paymentMethod || undefined,
    status: params.status || undefined,
  };
}

export function usePayments(params: Partial<SearchPaymentsDto>) {
  const normalizedParams = normalizePaymentSearchParams(params);

  return useQuery({
    queryFn: () => searchPayments(normalizedParams),
    queryKey: paymentQueryKeys.list(normalizedParams),
    retry: 1,
  });
}

export function usePayment(id: string | undefined) {
  return useQuery({
    enabled: Boolean(id),
    queryFn: () => getPayment(id ?? ''),
    queryKey: paymentQueryKeys.detail(id ?? ''),
    retry: 1,
  });
}

function usePaymentMutationInvalidation() {
  const queryClient = useQueryClient();

  return (id?: string) => {
    void queryClient.invalidateQueries({ queryKey: paymentQueryKeys.lists() });
    if (id) {
      void queryClient.invalidateQueries({ queryKey: paymentQueryKeys.detail(id) });
    }
  };
}

export function useCreatePayment() {
  const invalidate = usePaymentMutationInvalidation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePaymentDto) => createPayment(payload),
    onSuccess: (data) => {
      invalidate(data.id);
      queryClient.setQueryData(paymentQueryKeys.detail(data.id), data);
    },
    retry: 0,
  });
}

export function useAllocatePayment(id: string) {
  const invalidate = usePaymentMutationInvalidation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AllocatePaymentDto) => allocatePayment(id, payload),
    onSuccess: (data) => {
      invalidate(data.id);
      if (data.invoiceId) {
        void queryClient.invalidateQueries({ queryKey: ['billing', 'invoices'] });
      }
      queryClient.setQueryData(paymentQueryKeys.detail(data.id), data);
    },
    retry: 0,
  });
}
