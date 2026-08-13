import { axiosInstance } from '../../../services/axiosInstance';
import { BILLING_SERVICE_VERSION_API_ENDPOINTS } from '../constants';
import type {
  BillingApiResponse,
  PaginatedBillingServiceVersionsDto,
  SearchBillingServiceVersionsDto,
} from '../types';

export async function searchBillingServiceVersions(
  params: SearchBillingServiceVersionsDto
): Promise<PaginatedBillingServiceVersionsDto> {
  const response = await axiosInstance.post<BillingApiResponse<PaginatedBillingServiceVersionsDto>>(
    BILLING_SERVICE_VERSION_API_ENDPOINTS.SEARCH,
    params
  );

  return response.data.data;
}
