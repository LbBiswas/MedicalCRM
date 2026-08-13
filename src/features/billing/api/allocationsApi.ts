import { axiosInstance } from '../../../services/axiosInstance';
import { ALLOCATION_API_ENDPOINTS } from '../constants';
import type {
  AllocationResponseDto,
  BillingApiResponse,
  CreateAllocationDto,
  PaginatedAllocationsDto,
  PaymentResponseDto,
  SearchAllocationsDto,
} from '../types';

export async function searchAllocations(
  params: SearchAllocationsDto
): Promise<PaginatedAllocationsDto> {
  const response = await axiosInstance.get<BillingApiResponse<PaginatedAllocationsDto>>(
    ALLOCATION_API_ENDPOINTS.LIST,
    { params }
  );

  return response.data.data;
}

export async function getAllocation(id: string): Promise<AllocationResponseDto> {
  const response = await axiosInstance.get<BillingApiResponse<AllocationResponseDto>>(
    ALLOCATION_API_ENDPOINTS.DETAIL(id)
  );

  return response.data.data;
}

export async function createAllocation(payload: CreateAllocationDto): Promise<PaymentResponseDto> {
  const response = await axiosInstance.post<BillingApiResponse<PaymentResponseDto>>(
    ALLOCATION_API_ENDPOINTS.CREATE,
    payload
  );

  return response.data.data;
}

export async function createAllocationForPayment(
  paymentId: string,
  payload: Omit<CreateAllocationDto, 'paymentId'>
): Promise<PaymentResponseDto> {
  const response = await axiosInstance.post<BillingApiResponse<PaymentResponseDto>>(
    ALLOCATION_API_ENDPOINTS.CREATE_FOR_PAYMENT(paymentId),
    payload
  );

  return response.data.data;
}
