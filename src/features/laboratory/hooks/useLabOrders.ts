import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { labOrdersApi } from '../api';
import { laboratoryQueryKeys } from '../queryKeys';
import type {
  CancelLabOrderDto,
  CreateLabOrderDto,
  SearchLabOrdersDto,
  UpdateLabOrderStatusDto,
} from '../types';

export const useLabOrders = (filters: SearchLabOrdersDto) =>
  useQuery({
    queryKey: laboratoryQueryKeys.orders.list(filters),
    queryFn: () => labOrdersApi.search(filters),
  });

export const useLabOrder = (id: string, enabled = true) =>
  useQuery({
    queryKey: laboratoryQueryKeys.orders.detail(id),
    queryFn: () => labOrdersApi.getById(id),
    enabled: enabled && Boolean(id),
  });

export const useLabOrderByNumber = (orderNumber: string, enabled = true) =>
  useQuery({
    queryKey: laboratoryQueryKeys.orders.detailByNumber(orderNumber),
    queryFn: () => labOrdersApi.getByOrderNumber(orderNumber),
    enabled: enabled && Boolean(orderNumber),
  });

export const useCreateLabOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateLabOrderDto) => labOrdersApi.create(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.orders.lists() }),
  });
};

export const useUpdateLabOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      readonly id: string;
      readonly payload: UpdateLabOrderStatusDto;
    }) => labOrdersApi.updateStatus(id, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.orders.lists() });
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.orders.detail(data.id) });
    },
  });
};

export const useCancelLabOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { readonly id: string; readonly payload: CancelLabOrderDto }) =>
      labOrdersApi.cancel(id, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.orders.lists() });
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.orders.detail(data.id) });
    },
  });
};
