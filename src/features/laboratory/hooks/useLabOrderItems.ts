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
    mutationFn: async ({
      id,
      payload,
    }: {
      readonly id: string;
      readonly payload: UpdateLabOrderItemStatusDto;
    }) => {
      const currentItem = await labOrderItemsApi.getById(id);
      return labOrderItemsApi.updateStatus(id, {
        ...payload,
        expectedVersion: currentItem.version,
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.orderItems.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: laboratoryQueryKeys.orders.details() });
    },
  });
};
