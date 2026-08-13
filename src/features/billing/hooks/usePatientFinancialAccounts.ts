import { useQuery } from '@tanstack/react-query';
import {
  getPatientFinancialAccount,
  getPatientFinancialAccountByPatient,
  searchPatientFinancialAccounts,
} from '../api';
import { PFA_DEFAULT_SEARCH } from '../constants';
import type { PatientFinancialAccountSearchParams } from '../types';

export const patientFinancialAccountQueryKeys = {
  all: ['billing', 'patientFinancialAccounts'] as const,
  lists: () => [...patientFinancialAccountQueryKeys.all, 'list'] as const,
  list: (params: PatientFinancialAccountSearchParams) =>
    [...patientFinancialAccountQueryKeys.lists(), params] as const,
  details: () => [...patientFinancialAccountQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...patientFinancialAccountQueryKeys.details(), id] as const,
  byPatient: (patientId: string) =>
    [...patientFinancialAccountQueryKeys.details(), 'patient', patientId] as const,
};

export function normalizePfaSearchParams(
  params: Partial<PatientFinancialAccountSearchParams> = {}
): PatientFinancialAccountSearchParams {
  return {
    ...PFA_DEFAULT_SEARCH,
    ...params,
    search: params.search?.trim() || undefined,
    patientId: params.patientId?.trim() || undefined,
    status: params.status || undefined,
  };
}

export function usePatientFinancialAccounts(params: Partial<PatientFinancialAccountSearchParams>) {
  const normalizedParams = normalizePfaSearchParams(params);

  return useQuery({
    queryKey: patientFinancialAccountQueryKeys.list(normalizedParams),
    queryFn: () => searchPatientFinancialAccounts(normalizedParams),
    retry: 1,
  });
}

export function usePatientFinancialAccount(id: string | undefined) {
  return useQuery({
    queryKey: patientFinancialAccountQueryKeys.detail(id ?? ''),
    queryFn: () => getPatientFinancialAccount(id ?? ''),
    enabled: Boolean(id),
    retry: 1,
  });
}

export function usePatientFinancialAccountByPatient(patientId: string | undefined) {
  return useQuery({
    queryKey: patientFinancialAccountQueryKeys.byPatient(patientId ?? ''),
    queryFn: () => getPatientFinancialAccountByPatient(patientId ?? ''),
    enabled: Boolean(patientId),
    retry: 1,
  });
}
