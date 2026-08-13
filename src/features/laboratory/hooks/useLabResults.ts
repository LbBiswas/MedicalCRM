import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { labResultsApi } from '../api';
import { laboratoryQueryKeys } from '../queryKeys';
import type { EnterLabResultDto, UpdateLabResultDto, VerifyLabResultDto } from '../types';

export const useLabResult = (id: string, enabled = true) =>
  useQuery({
    queryKey: laboratoryQueryKeys.results.detail(id),
    queryFn: () => labResultsApi.getById(id),
    enabled: enabled && Boolean(id),
  });

export const useEnterLabResult = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      orderItemId,
      payload,
    }: {
      readonly orderItemId: string;
      readonly payload: EnterLabResultDto;
    }) => labResultsApi.enter(orderItemId, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.results.detail(data.id) });
      queryClient.invalidateQueries({
        queryKey: laboratoryQueryKeys.orderItems.detail(data.labOrderItemId),
      });
    },
  });
};

export const useUpdateLabResult = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { readonly id: string; readonly payload: UpdateLabResultDto }) =>
      labResultsApi.update(id, payload),
    onSuccess: (data) =>
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.results.detail(data.id) }),
  });
};

export const useVerifyLabResult = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { readonly id: string; readonly payload: VerifyLabResultDto }) =>
      labResultsApi.verify(id, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.results.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.history.all() });
    },
  });
};
