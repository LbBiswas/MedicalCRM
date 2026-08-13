import { useQuery } from '@tanstack/react-query';
import { getPendingCharges } from '../api';
import { PENDING_CHARGES_DEFAULT_QUERY } from '../constants';
import type { PendingChargeQueryParams } from '../types';

export const pendingChargeQueryKeys = {
  all: ['billing', 'pendingCharges'] as const,
  byPfa: (pfaIdentifier: string, params: PendingChargeQueryParams) =>
    [...pendingChargeQueryKeys.all, pfaIdentifier, params] as const,
};

export function normalizePendingChargeQueryParams(
  params: Partial<PendingChargeQueryParams> = {}
): PendingChargeQueryParams {
  return {
    ...PENDING_CHARGES_DEFAULT_QUERY,
    ...params,
    chargeNumber: params.chargeNumber?.trim() || undefined,
    department: params.department?.trim() || undefined,
    patient: params.patient?.trim() || undefined,
    pfa: params.pfa?.trim() || undefined,
    sourceModule: params.sourceModule?.trim() || undefined,
    status: params.status?.trim() || undefined,
    dateFrom: params.dateFrom?.trim() || undefined,
    dateTo: params.dateTo?.trim() || undefined,
  };
}

export function usePendingCharges(
  pfaIdentifier: string | undefined,
  params: Partial<PendingChargeQueryParams> = {}
) {
  const normalizedParams = normalizePendingChargeQueryParams(params);

  return useQuery({
    enabled: Boolean(pfaIdentifier),
    queryFn: () => getPendingCharges(pfaIdentifier ?? '', normalizedParams),
    queryKey: pendingChargeQueryKeys.byPfa(pfaIdentifier ?? '', normalizedParams),
    retry: 1,
  });
}
