import { axiosInstance } from '../../../services/axiosInstance';
import { REFUND_API_ENDPOINTS } from '../constants';
import type {
  BillingApiResponse,
  CreateRefundDto,
  PaginatedRefundsDto,
  RefundLifecycleActionDto,
  RefundResponseDto,
  SearchRefundsDto,
} from '../types';

export async function searchRefunds(params: SearchRefundsDto): Promise<PaginatedRefundsDto> {
  const response = await axiosInstance.post<BillingApiResponse<PaginatedRefundsDto>>(
    REFUND_API_ENDPOINTS.SEARCH,
    params
  );

  return response.data.data;
}

export async function getRefund(id: string): Promise<RefundResponseDto> {
  const response = await axiosInstance.get<BillingApiResponse<RefundResponseDto>>(
    REFUND_API_ENDPOINTS.DETAIL(id)
  );

  return response.data.data;
}

export async function createRefund(payload: CreateRefundDto): Promise<RefundResponseDto> {
  const response = await axiosInstance.post<BillingApiResponse<RefundResponseDto>>(
    REFUND_API_ENDPOINTS.CREATE,
    payload
  );

  return response.data.data;
}

export async function processRefund(
  id: string,
  payload: RefundLifecycleActionDto
): Promise<RefundResponseDto> {
  const response = await axiosInstance.post<BillingApiResponse<RefundResponseDto>>(
    REFUND_API_ENDPOINTS.PROCESS(id),
    payload
  );

  return response.data.data;
}
