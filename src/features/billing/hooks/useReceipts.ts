import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createReceipt, getReceipt, reprintReceipt, searchReceipts } from '../api';
import { RECEIPT_DEFAULT_SEARCH } from '../constants';
import type { CreateReceiptDto, ReprintReceiptDto, SearchReceiptsDto } from '../types';

export const receiptQueryKeys = {
  all: ['billing', 'receipts'] as const,
  lists: () => [...receiptQueryKeys.all, 'list'] as const,
  list: (params: SearchReceiptsDto) => [...receiptQueryKeys.lists(), params] as const,
  details: () => [...receiptQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...receiptQueryKeys.details(), id] as const,
};

export function normalizeReceiptSearchParams(
  params: Partial<SearchReceiptsDto> = {}
): SearchReceiptsDto {
  return {
    ...RECEIPT_DEFAULT_SEARCH,
    ...params,
    invoiceId: params.invoiceId?.trim() || undefined,
    issuedFrom: params.issuedFrom?.trim() || undefined,
    issuedTo: params.issuedTo?.trim() || undefined,
    paymentId: params.paymentId?.trim() || undefined,
    search: params.search?.trim() || undefined,
    status: params.status || undefined,
  };
}

export function useReceipts(params: Partial<SearchReceiptsDto>) {
  const normalizedParams = normalizeReceiptSearchParams(params);

  return useQuery({
    queryFn: () => searchReceipts(normalizedParams),
    queryKey: receiptQueryKeys.list(normalizedParams),
    retry: 1,
  });
}

export function useReceipt(id: string | undefined) {
  return useQuery({
    enabled: Boolean(id),
    queryFn: () => getReceipt(id ?? ''),
    queryKey: receiptQueryKeys.detail(id ?? ''),
    retry: 1,
  });
}

function useReceiptMutationInvalidation() {
  const queryClient = useQueryClient();

  return (id?: string) => {
    void queryClient.invalidateQueries({ queryKey: receiptQueryKeys.lists() });
    if (id) {
      void queryClient.invalidateQueries({ queryKey: receiptQueryKeys.detail(id) });
    }
  };
}

export function useCreateReceipt() {
  const invalidate = useReceiptMutationInvalidation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateReceiptDto) => createReceipt(payload),
    onSuccess: (data) => {
      invalidate(data.id);
      void queryClient.invalidateQueries({
        queryKey: ['billing', 'payments', 'detail', data.paymentId],
      });
      queryClient.setQueryData(receiptQueryKeys.detail(data.id), data);
    },
    retry: 0,
  });
}

export function useReprintReceipt(id: string) {
  const invalidate = useReceiptMutationInvalidation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ReprintReceiptDto) => reprintReceipt(id, payload),
    onSuccess: (data) => {
      invalidate(id);
      invalidate(data.id);
      queryClient.setQueryData(receiptQueryKeys.detail(data.id), data);
    },
    retry: 0,
  });
}
