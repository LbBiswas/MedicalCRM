import { axiosInstance } from '../../../services/axiosInstance';
import { BILLING_CATALOG_API_ENDPOINTS } from '../constants';
import type {
  BillingApiResponse,
  BillingServiceDetailDto,
  BillingServicePendingApprovalSummaryDto,
  BillingServiceVersionManagementDto,
  CreateBillingServiceDto,
  CreateBillingServiceVersionDto,
  PaginatedBillingServicesDto,
  SearchBillingServicesDto,
  UpdateBillingServiceDto,
} from '../types';

export async function searchBillingServices(
  params: SearchBillingServicesDto
): Promise<PaginatedBillingServicesDto> {
  const response = await axiosInstance.post<BillingApiResponse<PaginatedBillingServicesDto>>(
    BILLING_CATALOG_API_ENDPOINTS.SEARCH,
    params
  );
  return response.data.data;
}

export async function getBillingServicePendingApprovalSummary(
  categories: readonly string[]
): Promise<BillingServicePendingApprovalSummaryDto> {
  const response = await axiosInstance.get<BillingApiResponse<BillingServicePendingApprovalSummaryDto>>(
    BILLING_CATALOG_API_ENDPOINTS.PENDING_APPROVAL_SUMMARY,
    { params: { categories: categories.join(',') } }
  );
  return response.data.data;
}

export async function getBillingService(serviceCode: string): Promise<BillingServiceDetailDto> {
  const response = await axiosInstance.get<BillingApiResponse<BillingServiceDetailDto>>(
    BILLING_CATALOG_API_ENDPOINTS.DETAIL(serviceCode)
  );
  return response.data.data;
}

export async function createBillingService(
  payload: CreateBillingServiceDto
): Promise<BillingServiceDetailDto> {
  const response = await axiosInstance.post<BillingApiResponse<BillingServiceDetailDto>>(
    BILLING_CATALOG_API_ENDPOINTS.CREATE,
    payload
  );
  return response.data.data;
}

export async function updateBillingService(
  serviceCode: string,
  payload: UpdateBillingServiceDto
): Promise<BillingServiceDetailDto> {
  const response = await axiosInstance.patch<BillingApiResponse<BillingServiceDetailDto>>(
    BILLING_CATALOG_API_ENDPOINTS.DETAIL(serviceCode),
    payload
  );
  return response.data.data;
}

export async function createBillingServiceVersion(
  serviceCode: string,
  payload: CreateBillingServiceVersionDto
): Promise<BillingServiceVersionManagementDto> {
  const response = await axiosInstance.post<BillingApiResponse<BillingServiceVersionManagementDto>>(
    BILLING_CATALOG_API_ENDPOINTS.VERSIONS(serviceCode),
    payload
  );
  return response.data.data;
}

export async function submitBillingServiceVersion(
  serviceCode: string,
  versionNumber: number
): Promise<BillingServiceVersionManagementDto> {
  const response = await axiosInstance.post<BillingApiResponse<BillingServiceVersionManagementDto>>(
    BILLING_CATALOG_API_ENDPOINTS.VERSION_SUBMIT(serviceCode, versionNumber)
  );
  return response.data.data;
}

export async function approveBillingServiceVersion(
  serviceCode: string,
  versionNumber: number
): Promise<BillingServiceVersionManagementDto> {
  const response = await axiosInstance.post<BillingApiResponse<BillingServiceVersionManagementDto>>(
    BILLING_CATALOG_API_ENDPOINTS.VERSION_APPROVE(serviceCode, versionNumber)
  );
  return response.data.data;
}

export async function rejectBillingServiceVersion(
  serviceCode: string,
  versionNumber: number,
  reason: string
): Promise<BillingServiceVersionManagementDto> {
  const response = await axiosInstance.post<BillingApiResponse<BillingServiceVersionManagementDto>>(
    BILLING_CATALOG_API_ENDPOINTS.VERSION_REJECT(serviceCode, versionNumber),
    { reason }
  );
  return response.data.data;
}

export async function activateBillingServiceVersion(
  serviceCode: string,
  versionNumber: number
): Promise<BillingServiceVersionManagementDto> {
  const response = await axiosInstance.post<BillingApiResponse<BillingServiceVersionManagementDto>>(
    BILLING_CATALOG_API_ENDPOINTS.VERSION_ACTIVATE(serviceCode, versionNumber)
  );
  return response.data.data;
}

export async function deactivateBillingServiceVersion(
  serviceCode: string,
  versionNumber: number
): Promise<BillingServiceVersionManagementDto> {
  const response = await axiosInstance.post<BillingApiResponse<BillingServiceVersionManagementDto>>(
    BILLING_CATALOG_API_ENDPOINTS.VERSION_DEACTIVATE(serviceCode, versionNumber)
  );
  return response.data.data;
}
