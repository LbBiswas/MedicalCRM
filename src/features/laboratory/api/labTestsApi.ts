import { apiClient, unwrapApiResponse } from '../../../services/apiClient';
import type {
  CreateLabTestDto,
  LaboratoryBillingMappingPreviewDto,
  LaboratoryBillingMappingResponseDto,
  LabTestResponseDto,
  PaginatedResponseDto,
  SearchLabTestsDto,
  UpsertLaboratoryBillingMappingDto,
  UpdateLabTestDto,
} from '../types';

export const labTestsApi = {
  search: async (payload: SearchLabTestsDto): Promise<PaginatedResponseDto<LabTestResponseDto>> =>
    unwrapApiResponse(await apiClient.post('/lab-tests/search', payload)),

  getById: async (id: string): Promise<LabTestResponseDto> =>
    unwrapApiResponse(await apiClient.get(`/lab-tests/${id}`)),

  getByCode: async (testCode: string): Promise<LabTestResponseDto> =>
    unwrapApiResponse(await apiClient.get(`/lab-tests/code/${encodeURIComponent(testCode)}`)),

  create: async (payload: CreateLabTestDto): Promise<LabTestResponseDto> =>
    unwrapApiResponse(await apiClient.post('/lab-tests', payload)),

  update: async (id: string, payload: UpdateLabTestDto): Promise<LabTestResponseDto> =>
    unwrapApiResponse(await apiClient.put(`/lab-tests/${id}`, payload)),

  activate: async (id: string, expectedVersion: number): Promise<LabTestResponseDto> =>
    unwrapApiResponse(await apiClient.patch(`/lab-tests/${id}/activate`, { expectedVersion })),

  deactivate: async (id: string, expectedVersion: number): Promise<LabTestResponseDto> =>
    unwrapApiResponse(await apiClient.patch(`/lab-tests/${id}/deactivate`, { expectedVersion })),

  getBillingMapping: async (testCode: string): Promise<LaboratoryBillingMappingResponseDto> =>
    unwrapApiResponse(
      await apiClient.get(`/lab-tests/code/${encodeURIComponent(testCode)}/billing-mapping`)
    ),

  previewBillingMapping: async (
    testCode: string,
    payload: LaboratoryBillingMappingPreviewDto
  ): Promise<LaboratoryBillingMappingResponseDto> =>
    unwrapApiResponse(
      await apiClient.post(
        `/lab-tests/code/${encodeURIComponent(testCode)}/billing-mapping/preview`,
        payload
      )
    ),

  upsertBillingMapping: async (
    testCode: string,
    payload: UpsertLaboratoryBillingMappingDto
  ): Promise<LaboratoryBillingMappingResponseDto> =>
    unwrapApiResponse(
      await apiClient.put(`/lab-tests/code/${encodeURIComponent(testCode)}/billing-mapping`, payload)
    ),

  deactivateBillingMapping: async (
    testCode: string,
    expectedVersion: number
  ): Promise<LaboratoryBillingMappingResponseDto> =>
    unwrapApiResponse(
      await apiClient.patch(
        `/lab-tests/code/${encodeURIComponent(testCode)}/billing-mapping/deactivate`,
        { expectedVersion }
      )
    ),
} as const;
