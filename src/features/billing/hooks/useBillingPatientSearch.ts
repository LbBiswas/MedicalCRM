import { useQuery } from '@tanstack/react-query';
import { getPatients } from '../../../services/api';
import type { PatientDto } from '../../../types/api';

export interface BillingPatientSearchParams {
  readonly hospitalId: string;
  readonly page: number;
  readonly search: string;
  readonly size: number;
  readonly sort: readonly string[];
}

export interface BillingPatientSearchResult {
  readonly content: readonly PatientDto[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}

export const billingPatientSearchQueryKeys = {
  all: ['billing', 'patientSearch'] as const,
  list: (params: BillingPatientSearchParams) =>
    [...billingPatientSearchQueryKeys.all, params] as const,
};

const MIN_PATIENT_SEARCH_LENGTH = 2;

export function useBillingPatientSearch(params: BillingPatientSearchParams) {
  const normalizedSearch = params.search.trim();
  const normalizedParams: BillingPatientSearchParams = {
    ...params,
    search: normalizedSearch,
  };

  return useQuery({
    queryKey: billingPatientSearchQueryKeys.list(normalizedParams),
    queryFn: async (): Promise<BillingPatientSearchResult> => {
      const response = await getPatients({
        hospitalId: normalizedParams.hospitalId,
        page: normalizedParams.page,
        search: normalizedParams.search,
        size: normalizedParams.size,
        sort: normalizedParams.sort,
      });

      return {
        content: response.content.map((item) => item.patientDTO),
        page: response.page,
        size: response.size,
        totalElements: response.totalElements,
        totalPages: response.totalPages,
      };
    },
    enabled:
      Boolean(normalizedParams.hospitalId) && normalizedSearch.length >= MIN_PATIENT_SEARCH_LENGTH,
    retry: 1,
  });
}
