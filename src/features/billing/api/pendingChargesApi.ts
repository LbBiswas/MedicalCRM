import { axiosInstance } from '../../../services/axiosInstance';
import { PENDING_CHARGES_API_ENDPOINTS } from '../constants';
import type {
  BillingApiResponse,
  PendingChargeQueryParams,
  PendingChargesResponseDto,
} from '../types';

export async function getPendingCharges(
  pfaIdentifier: string,
  params: PendingChargeQueryParams
): Promise<PendingChargesResponseDto> {
  const response = await axiosInstance.get<BillingApiResponse<PendingChargesResponseDto>>(
    PENDING_CHARGES_API_ENDPOINTS.BY_PFA(pfaIdentifier),
    { params }
  );

  return response.data.data;
}
