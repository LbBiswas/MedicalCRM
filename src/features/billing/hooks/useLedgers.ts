import { useQuery } from '@tanstack/react-query';
import { getLedger, searchLedgers } from '../api';
import { LEDGER_DEFAULT_SEARCH } from '../constants';
import type { SearchLedgersDto } from '../types';

export const ledgerQueryKeys = {
  all: ['billing', 'ledger'] as const,
  lists: () => [...ledgerQueryKeys.all, 'list'] as const,
  list: (params: SearchLedgersDto) => [...ledgerQueryKeys.lists(), params] as const,
  details: () => [...ledgerQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...ledgerQueryKeys.details(), id] as const,
};

export function normalizeLedgerSearchParams(
  params: Partial<SearchLedgersDto> = {}
): SearchLedgersDto {
  return {
    ...LEDGER_DEFAULT_SEARCH,
    ...params,
    correlationId: params.correlationId?.trim() || undefined,
    eventFrom: params.eventFrom?.trim() || undefined,
    eventTo: params.eventTo?.trim() || undefined,
    invoiceId: params.invoiceId?.trim() || undefined,
    paymentId: params.paymentId?.trim() || undefined,
    pfaId: params.pfaId?.trim() || undefined,
    sourceAggregate: params.sourceAggregate?.trim() || undefined,
    sourceAggregateId: params.sourceAggregateId?.trim() || undefined,
    eventType: params.eventType || undefined,
  };
}

export function useLedgers(params: Partial<SearchLedgersDto>) {
  const normalizedParams = normalizeLedgerSearchParams(params);

  return useQuery({
    queryFn: () => searchLedgers(normalizedParams),
    queryKey: ledgerQueryKeys.list(normalizedParams),
    retry: 1,
  });
}

export function useLedger(id: string | undefined) {
  return useQuery({
    enabled: Boolean(id),
    queryFn: () => getLedger(id ?? ''),
    queryKey: ledgerQueryKeys.detail(id ?? ''),
    retry: 1,
  });
}
