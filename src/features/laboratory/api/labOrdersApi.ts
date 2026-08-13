import { apiClient, unwrapApiResponse } from '../../../services/apiClient';
import type {
  CancelLabOrderDto,
  CreateLabOrderDto,
  LabOrderResponseDto,
  PaginatedResponseDto,
  SearchLabOrdersDto,
  UpdateLabOrderStatusDto,
} from '../types';

export const labOrdersApi = {
  search: async (payload: SearchLabOrdersDto): Promise<PaginatedResponseDto<LabOrderResponseDto>> =>
    unwrapApiResponse(await apiClient.post('/lab-orders/search', payload)),

  getById: async (id: string): Promise<LabOrderResponseDto> =>
    unwrapApiResponse(await apiClient.get(`/lab-orders/${id}`)),

  getByOrderNumber: async (orderNumber: string): Promise<LabOrderResponseDto> =>
    unwrapApiResponse(await apiClient.get(`/lab-orders/number/${orderNumber}`)),

  create: async (payload: CreateLabOrderDto): Promise<LabOrderResponseDto> =>
    unwrapApiResponse(await apiClient.post('/lab-orders', payload)),

  updateStatus: async (
    id: string,
    payload: UpdateLabOrderStatusDto
  ): Promise<LabOrderResponseDto> =>
    unwrapApiResponse(await apiClient.patch(`/lab-orders/${id}/status`, payload)),

  cancel: async (id: string, payload: CancelLabOrderDto): Promise<LabOrderResponseDto> =>
    unwrapApiResponse(await apiClient.post(`/lab-orders/${id}/cancel`, payload)),
} as const;
