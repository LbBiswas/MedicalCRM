import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { labTestsApi } from '../api';
import { laboratoryQueryKeys } from '../queryKeys';
import type { CreateLabTestDto, SearchLabTestsDto, UpdateLabTestDto } from '../types';

export const useLabTests = (filters: SearchLabTestsDto) =>
  useQuery({
    queryKey: laboratoryQueryKeys.catalog.list(filters),
    queryFn: () => labTestsApi.search(filters),
  });

export const useLabTest = (id: string, enabled = true) =>
  useQuery({
    queryKey: laboratoryQueryKeys.catalog.detail(id),
    queryFn: () => labTestsApi.getById(id),
    enabled: enabled && Boolean(id),
  });

export const useCreateLabTest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateLabTestDto) => labTestsApi.create(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.catalog.lists() }),
  });
};

export const useUpdateLabTest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { readonly id: string; readonly payload: UpdateLabTestDto }) =>
      labTestsApi.update(id, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.catalog.lists() });
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.catalog.detail(data.id) });
    },
  });
};

export const useActivateLabTest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      expectedVersion,
    }: {
      readonly id: string;
      readonly expectedVersion: number;
    }) => labTestsApi.activate(id, expectedVersion),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.catalog.lists() });
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.catalog.detail(data.id) });
    },
  });
};

export const useDeactivateLabTest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      expectedVersion,
    }: {
      readonly id: string;
      readonly expectedVersion: number;
    }) => labTestsApi.deactivate(id, expectedVersion),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.catalog.lists() });
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.catalog.detail(data.id) });
    },
  });
};
