import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cancelInvoice, createInvoiceFromChargeSheet, getInvoice, searchInvoices } from '../api';
import { INVOICE_DEFAULT_SEARCH } from '../constants';
import type {
  CreateInvoiceFromChargeSheetDto,
  InvoiceActionDto,
  SearchInvoicesDto,
} from '../types';

export const invoiceQueryKeys = {
  all: ['billing', 'invoices'] as const,
  lists: () => [...invoiceQueryKeys.all, 'list'] as const,
  list: (params: SearchInvoicesDto) => [...invoiceQueryKeys.lists(), params] as const,
  details: () => [...invoiceQueryKeys.all, 'detail'] as const,
  detail: (identifier: string) => [...invoiceQueryKeys.details(), identifier] as const,
};

export function normalizeInvoiceSearchParams(
  params: Partial<SearchInvoicesDto> = {}
): SearchInvoicesDto {
  return {
    ...INVOICE_DEFAULT_SEARCH,
    ...params,
    dateFrom: params.dateFrom?.trim() || undefined,
    dateTo: params.dateTo?.trim() || undefined,
    patientId: params.patientId?.trim() || undefined,
    pfaId: params.pfaId?.trim() || undefined,
    search: params.search?.trim() || undefined,
    status: params.status || undefined,
  };
}

export function useInvoices(params: Partial<SearchInvoicesDto>) {
  const normalizedParams = normalizeInvoiceSearchParams(params);

  return useQuery({
    queryFn: () => searchInvoices(normalizedParams),
    queryKey: invoiceQueryKeys.list(normalizedParams),
    retry: 1,
  });
}

export function useInvoice(id: string | undefined) {
  return useQuery({
    enabled: Boolean(id),
    queryFn: () => getInvoice(id ?? ''),
    queryKey: invoiceQueryKeys.detail(id ?? ''),
    retry: 1,
  });
}

function useInvoiceMutationInvalidation() {
  const queryClient = useQueryClient();

  return (identifier?: string) => {
    void queryClient.invalidateQueries({ queryKey: invoiceQueryKeys.lists() });
    if (identifier) {
      void queryClient.invalidateQueries({ queryKey: invoiceQueryKeys.detail(identifier) });
    }
  };
}

export function useCreateInvoiceFromChargeSheet() {
  const invalidate = useInvoiceMutationInvalidation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateInvoiceFromChargeSheetDto) => createInvoiceFromChargeSheet(payload),
    onSuccess: (data) => {
      invalidate(data.invoiceNumber);
      queryClient.setQueryData(invoiceQueryKeys.detail(data.invoiceNumber), data);
    },
    retry: 0,
  });
}

export function useCancelInvoice(id: string) {
  const invalidate = useInvoiceMutationInvalidation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: InvoiceActionDto) => cancelInvoice(id, payload),
    onSuccess: (data) => {
      invalidate(data.invoiceNumber);
      queryClient.setQueryData(invoiceQueryKeys.detail(data.invoiceNumber), data);
    },
    retry: 0,
  });
}
