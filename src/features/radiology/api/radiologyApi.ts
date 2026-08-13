import { apiClient, unwrapApiResponse } from '../../../services/apiClient';
import { getDoctors, searchDepartments } from '../../../services/api';
import type { DepartmentDto, DoctorDto } from '../../../types/api';
import type {
  CreateRadiologyOrderDto,
  PaginatedResponseDto,
  PatientRadiologyHistoryResponseDto,
  RadiologyBillingMappingResponseDto,
  RadiologyOrderResponseDto,
  RadiologyResultResponseDto,
  RadiologyServiceCategoryResponseDto,
  RadiologyServiceMasterResponseDto,
  RadiologyTestResponseDto,
  SearchRadiologyOrdersDto,
  UpsertRadiologyBillingMappingDto,
} from '../types';

type SearchRadiologyServiceCategoriesPayload = {
  page: number;
  size: number;
  search?: string;
  active?: boolean;
  sortBy?: 'createdAt' | 'updatedAt' | 'name' | 'businessCode' | 'categoryNumber';
  sortDirection?: 'asc' | 'desc';
};

type SearchRadiologyServicesPayload = {
  page: number;
  size: number;
  search?: string;
  categoryId?: string;
  departmentId?: string;
  status?: string;
  active?: boolean;
  requiresContrast?: boolean;
  requiresFasting?: boolean;
  requiresConsent?: boolean;
  sortBy?: 'createdAt' | 'updatedAt' | 'serviceName' | 'serviceNumber' | 'displayOrder';
  sortDirection?: 'asc' | 'desc';
};

export const radiologyApi = {
  searchDepartments: async (): Promise<PaginatedResponseDto<DepartmentDto>> =>
    searchDepartments({ page: 0, size: 100, sortBy: 'name', sortDirection: 'asc' }) as Promise<
      PaginatedResponseDto<DepartmentDto>
    >,

  searchDoctors: async (
    hospitalId: string,
    departmentId: string
  ): Promise<PaginatedResponseDto<DoctorDto>> =>
    getDoctors({ hospitalId, departmentId, page: 0, size: 100, active: true }) as Promise<
      PaginatedResponseDto<DoctorDto>
    >,

  searchTests: async (): Promise<PaginatedResponseDto<RadiologyTestResponseDto>> =>
    unwrapApiResponse(
      await apiClient.post('/radiology/tests/search', {
        page: 0,
        size: 100,
        active: true,
        sortBy: 'name',
        sortDirection: 'asc',
      })
    ),

  searchOrders: async (
    payload: SearchRadiologyOrdersDto
  ): Promise<PaginatedResponseDto<RadiologyOrderResponseDto>> =>
    unwrapApiResponse(await apiClient.post('/radiology/orders/search', payload)),

  getOrder: async (id: string): Promise<RadiologyOrderResponseDto> =>
    unwrapApiResponse(await apiClient.get(`/radiology/orders/${id}`)),

  createOrder: async (payload: CreateRadiologyOrderDto): Promise<RadiologyOrderResponseDto> =>
    unwrapApiResponse(await apiClient.post('/radiology/orders', payload)),

  updateOrderStatus: async (
    id: string,
    payload: { status: string; expectedVersion: number; reason?: string }
  ): Promise<RadiologyOrderResponseDto> =>
    unwrapApiResponse(await apiClient.patch(`/radiology/orders/${id}/status`, payload)),

  cancelOrder: async (
    id: string,
    payload: { cancellationReason: string; expectedVersion: number }
  ): Promise<RadiologyOrderResponseDto> =>
    unwrapApiResponse(await apiClient.post(`/radiology/orders/${id}/cancel`, payload)),

  enterResult: async (
    orderItemId: string,
    payload: {
      resultText?: string;
      findings?: string;
      impression?: string;
      recommendation?: string;
    }
  ): Promise<RadiologyResultResponseDto> =>
    unwrapApiResponse(
      await apiClient.post(`/radiology/order-items/${orderItemId}/results`, payload)
    ),

  approveResult: async (
    resultId: string,
    payload: { expectedVersion: number; approvalNotes?: string }
  ): Promise<RadiologyResultResponseDto> =>
    unwrapApiResponse(await apiClient.post(`/radiology/results/${resultId}/approve`, payload)),

  patientHistory: async (
    patientId: string
  ): Promise<PaginatedResponseDto<PatientRadiologyHistoryResponseDto>> =>
    unwrapApiResponse(
      await apiClient.get(`/patients/${patientId}/radiology-results`, {
        params: { page: 0, size: 20 },
      })
    ),

  searchServiceCategories: async (
    payload: SearchRadiologyServiceCategoriesPayload = { page: 0, size: 100, active: true }
  ): Promise<PaginatedResponseDto<RadiologyServiceCategoryResponseDto>> =>
    unwrapApiResponse(await apiClient.post('/radiology/service-categories/search', payload)),

  createServiceCategory: async (payload: {
    businessCode: string;
    name: string;
    description?: string;
    active?: boolean;
  }): Promise<RadiologyServiceCategoryResponseDto> =>
    unwrapApiResponse(await apiClient.post('/radiology/service-categories', payload)),

  updateServiceCategory: async (
    id: string,
    payload: Partial<{
      businessCode: string;
      name: string;
      description: string | null;
      active: boolean;
    }> & { expectedVersion: number }
  ): Promise<RadiologyServiceCategoryResponseDto> =>
    unwrapApiResponse(await apiClient.put(`/radiology/service-categories/${id}`, payload)),

  deactivateServiceCategory: async (
    id: string,
    expectedVersion: number
  ): Promise<RadiologyServiceCategoryResponseDto> =>
    unwrapApiResponse(
      await apiClient.patch(`/radiology/service-categories/${id}/deactivate`, { expectedVersion })
    ),

  reactivateServiceCategory: async (
    id: string,
    expectedVersion: number
  ): Promise<RadiologyServiceCategoryResponseDto> =>
    unwrapApiResponse(
      await apiClient.patch(`/radiology/service-categories/${id}/reactivate`, { expectedVersion })
    ),

  searchServices: async (
    payload: SearchRadiologyServicesPayload = {
      page: 0,
      size: 100,
      active: true,
      status: 'ACTIVE',
      sortBy: 'displayOrder',
      sortDirection: 'asc',
    }
  ): Promise<PaginatedResponseDto<RadiologyServiceMasterResponseDto>> =>
    unwrapApiResponse(await apiClient.post('/radiology/services/search', payload)),

  getService: async (id: string): Promise<RadiologyServiceMasterResponseDto> =>
    unwrapApiResponse(await apiClient.get(`/radiology/services/${id}`)),

  getServiceBillingMapping: async (
    serviceNumber: string,
    asOf?: string
  ): Promise<RadiologyBillingMappingResponseDto> =>
    unwrapApiResponse(
      await apiClient.get(`/radiology/services/${serviceNumber}/billing-mapping`, {
        params: asOf ? { asOf } : undefined,
      })
    ),

  upsertServiceBillingMapping: async (
    serviceNumber: string,
    payload: UpsertRadiologyBillingMappingDto
  ): Promise<RadiologyBillingMappingResponseDto> =>
    unwrapApiResponse(
      await apiClient.put(`/radiology/services/${serviceNumber}/billing-mapping`, payload)
    ),

  deactivateServiceBillingMapping: async (
    serviceNumber: string,
    payload: { expectedVersion: number }
  ): Promise<RadiologyBillingMappingResponseDto> =>
    unwrapApiResponse(
      await apiClient.patch(
        `/radiology/services/${serviceNumber}/billing-mapping/deactivate`,
        payload
      )
    ),

  createService: async (
    payload: Record<string, unknown>
  ): Promise<RadiologyServiceMasterResponseDto> =>
    unwrapApiResponse(await apiClient.post('/radiology/services', payload)),

  updateService: async (
    id: string,
    payload: Record<string, unknown> & { expectedVersion: number }
  ): Promise<RadiologyServiceMasterResponseDto> =>
    unwrapApiResponse(await apiClient.put(`/radiology/services/${id}`, payload)),

  deactivateService: async (
    id: string,
    expectedVersion: number
  ): Promise<RadiologyServiceMasterResponseDto> =>
    unwrapApiResponse(
      await apiClient.patch(`/radiology/services/${id}/deactivate`, { expectedVersion })
    ),

  reactivateService: async (
    id: string,
    expectedVersion: number
  ): Promise<RadiologyServiceMasterResponseDto> =>
    unwrapApiResponse(
      await apiClient.patch(`/radiology/services/${id}/reactivate`, { expectedVersion })
    ),
} as const;
