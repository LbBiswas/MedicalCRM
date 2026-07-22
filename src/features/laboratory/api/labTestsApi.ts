import { apiClient, unwrapApiResponse } from '../../../services/apiClient';
import type {
  CreateLabTestDto,
  LabTestResponseDto,
  PaginatedResponseDto,
  SearchLabTestsDto,
  UpdateLabTestDto,
} from '../types';

export const labTestsApi = {
  search: async (payload: SearchLabTestsDto): Promise<PaginatedResponseDto<LabTestResponseDto>> =>
    unwrapApiResponse(await apiClient.post('/lab-tests/search', payload)),

  getById: async (id: string): Promise<LabTestResponseDto> =>
    unwrapApiResponse(await apiClient.get(`/lab-tests/${id}`)),

  create: async (payload: CreateLabTestDto): Promise<LabTestResponseDto> =>
    unwrapApiResponse(await apiClient.post('/lab-tests', payload)),

  update: async (id: string, payload: UpdateLabTestDto): Promise<LabTestResponseDto> =>
    unwrapApiResponse(await apiClient.put(`/lab-tests/${id}`, payload)),

  activate: async (id: string, expectedVersion: number): Promise<LabTestResponseDto> =>
    unwrapApiResponse(await apiClient.patch(`/lab-tests/${id}/activate`, { expectedVersion })),

  deactivate: async (id: string, expectedVersion: number): Promise<LabTestResponseDto> =>
    unwrapApiResponse(await apiClient.patch(`/lab-tests/${id}/deactivate`, { expectedVersion })),
} as const;
