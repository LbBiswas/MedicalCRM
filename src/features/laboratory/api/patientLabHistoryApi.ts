import { apiClient, unwrapApiResponse } from '../../../services/apiClient';
import type {
  PaginatedResponseDto,
  PatientLabHistoryQueryDto,
  PatientLabHistoryResponseDto,
} from '../types';

export const patientLabHistoryApi = {
  getByPatientId: async (
    patientId: string,
    params: PatientLabHistoryQueryDto
  ): Promise<PaginatedResponseDto<PatientLabHistoryResponseDto>> =>
    unwrapApiResponse(await apiClient.get(`/patients/${patientId}/lab-results`, { params })),
} as const;
