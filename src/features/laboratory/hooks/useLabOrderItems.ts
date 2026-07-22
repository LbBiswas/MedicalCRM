import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { labOrderItemsApi } from '../api';
import { laboratoryQueryKeys } from '../queryKeys';
import type { UpdateLabOrderItemStatusDto } from '../types';

export const useLabOrderItem = (id: string, enabled = true) =>
  useQuery({
    queryKey: laboratoryQueryKeys.orderItems.detail(id),
    queryFn: () => labOrderItemsApi.getById(id),
    enabled: enabled && Boolean(id),
  });

export const useUpdateLabOrderItemStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { readonly id: string; readonly payload: UpdateLabOrderItemStatusDto }) =>
      labOrderItemsApi.updateStatus(id, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.orderItems.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.orders.detail(data.labOrderId) });
    },
  });
};
