import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createChargeSheet,
  deleteChargeSheet,
  getChargeSheet,
  postChargeSheet,
  searchChargeSheets,
  submitChargeSheet,
  updateChargeSheet,
  verifyChargeSheet,
} from '../api';
import { CHARGE_SHEET_DEFAULT_SEARCH } from '../constants';
import type {
  ChargeSheetVersionDto,
  CreateChargeSheetDto,
  SearchChargeSheetsDto,
  UpdateChargeSheetDto,
} from '../types';

export const chargeSheetQueryKeys = {
  all: ['billing', 'chargeSheets'] as const,
  lists: () => [...chargeSheetQueryKeys.all, 'list'] as const,
  list: (params: SearchChargeSheetsDto) => [...chargeSheetQueryKeys.lists(), params] as const,
  details: () => [...chargeSheetQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...chargeSheetQueryKeys.details(), id] as const,
};

export function normalizeChargeSheetSearchParams(
  params: Partial<SearchChargeSheetsDto> = {}
): SearchChargeSheetsDto {
  return {
    ...CHARGE_SHEET_DEFAULT_SEARCH,
    ...params,
    search: params.search?.trim() || undefined,
    patientId: params.patientId?.trim() || undefined,
    sourceModule: params.sourceModule || undefined,
    status: params.status || undefined,
  };
}

export function useChargeSheets(params: Partial<SearchChargeSheetsDto>) {
  const normalizedParams = normalizeChargeSheetSearchParams(params);

  return useQuery({
    queryKey: chargeSheetQueryKeys.list(normalizedParams),
    queryFn: () => searchChargeSheets(normalizedParams),
    retry: 1,
  });
}

export function useChargeSheet(id: string | undefined) {
  return useQuery({
    queryKey: chargeSheetQueryKeys.detail(id ?? ''),
    queryFn: () => getChargeSheet(id ?? ''),
    enabled: Boolean(id),
    retry: 1,
  });
}

function useChargeSheetMutationInvalidation() {
  const queryClient = useQueryClient();

  return (id?: string) => {
    void queryClient.invalidateQueries({ queryKey: chargeSheetQueryKeys.lists() });
    if (id) {
      void queryClient.invalidateQueries({ queryKey: chargeSheetQueryKeys.detail(id) });
    }
  };
}

export function useCreateChargeSheet() {
  const invalidate = useChargeSheetMutationInvalidation();

  return useMutation({
    mutationFn: (payload: CreateChargeSheetDto) => createChargeSheet(payload),
    onSuccess: (data) => invalidate(data.id),
    retry: 0,
  });
}

export function useUpdateChargeSheet(id: string) {
  const invalidate = useChargeSheetMutationInvalidation();

  return useMutation({
    mutationFn: (payload: UpdateChargeSheetDto) => updateChargeSheet(id, payload),
    onSuccess: (data) => invalidate(data.id),
    retry: 0,
  });
}

export function useSubmitChargeSheet(id: string) {
  const invalidate = useChargeSheetMutationInvalidation();

  return useMutation({
    mutationFn: (payload: ChargeSheetVersionDto) => submitChargeSheet(id, payload),
    onSuccess: (data) => invalidate(data.id),
    retry: 0,
  });
}

export function useVerifyChargeSheet(id: string) {
  const invalidate = useChargeSheetMutationInvalidation();

  return useMutation({
    mutationFn: (payload: ChargeSheetVersionDto) => verifyChargeSheet(id, payload),
    onSuccess: (data) => invalidate(data.id),
    retry: 0,
  });
}

export function usePostChargeSheet(id: string) {
  const invalidate = useChargeSheetMutationInvalidation();

  return useMutation({
    mutationFn: (payload: ChargeSheetVersionDto) => postChargeSheet(id, payload),
    onSuccess: (data) => invalidate(data.id),
    retry: 0,
  });
}

export function useDeleteChargeSheet(id: string) {
  const invalidate = useChargeSheetMutationInvalidation();

  return useMutation({
    mutationFn: (payload: ChargeSheetVersionDto) => deleteChargeSheet(id, payload),
    onSuccess: (data) => invalidate(data.id),
    retry: 0,
  });
}
