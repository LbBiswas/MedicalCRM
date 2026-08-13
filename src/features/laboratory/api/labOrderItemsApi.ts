import { apiClient, unwrapApiResponse } from '../../../services/apiClient';
import type { LabOrderItemResponseDto, UpdateLabOrderItemStatusDto } from '../types';

export const labOrderItemsApi = {
  getById: async (id: string): Promise<LabOrderItemResponseDto> =>
    unwrapApiResponse(await apiClient.get(`/lab-order-items/${id}`)),

  updateStatus: async (
    id: string,
    payload: UpdateLabOrderItemStatusDto
  ): Promise<LabOrderItemResponseDto> =>
    unwrapApiResponse(await apiClient.patch(`/lab-order-items/${id}/status`, payload)),
} as const;
