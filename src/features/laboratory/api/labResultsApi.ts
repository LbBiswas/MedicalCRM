import { apiClient, unwrapApiResponse } from '../../../services/apiClient';
import type {
  EnterLabResultDto,
  LabResultResponseDto,
  UpdateLabResultDto,
  VerifyLabResultDto,
} from '../types';

export const labResultsApi = {
  getById: async (id: string): Promise<LabResultResponseDto> =>
    unwrapApiResponse(await apiClient.get(`/lab-results/${id}`)),

  enter: async (orderItemId: string, payload: EnterLabResultDto): Promise<LabResultResponseDto> =>
    unwrapApiResponse(await apiClient.post(`/lab-order-items/${orderItemId}/results`, payload)),

  update: async (id: string, payload: UpdateLabResultDto): Promise<LabResultResponseDto> =>
    unwrapApiResponse(await apiClient.put(`/lab-results/${id}`, payload)),

  verify: async (id: string, payload: VerifyLabResultDto): Promise<LabResultResponseDto> =>
    unwrapApiResponse(await apiClient.post(`/lab-results/${id}/verify`, payload)),
} as const;
