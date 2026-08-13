import { axiosInstance } from '../../../services/axiosInstance';
import { PAYMENT_API_ENDPOINTS } from '../constants';
import type {
  AllocatePaymentDto,
  BillingApiResponse,
  CreatePaymentDto,
  PaginatedPaymentsDto,
  PaymentResponseDto,
  SearchPaymentsDto,
} from '../types';

export async function searchPayments(params: SearchPaymentsDto): Promise<PaginatedPaymentsDto> {
  const response = await axiosInstance.post<BillingApiResponse<PaginatedPaymentsDto>>(
    PAYMENT_API_ENDPOINTS.SEARCH,
    params
  );

  return response.data.data;
}

export async function getPayment(id: string): Promise<PaymentResponseDto> {
  const response = await axiosInstance.get<BillingApiResponse<PaymentResponseDto>>(
    PAYMENT_API_ENDPOINTS.DETAIL(id)
  );

  return response.data.data;
}

export async function createPayment(payload: CreatePaymentDto): Promise<PaymentResponseDto> {
  const response = await axiosInstance.post<BillingApiResponse<PaymentResponseDto>>(
    PAYMENT_API_ENDPOINTS.CREATE,
    payload
  );

  return response.data.data;
}

export async function allocatePayment(
  id: string,
  payload: AllocatePaymentDto
): Promise<PaymentResponseDto> {
  const response = await axiosInstance.post<BillingApiResponse<PaymentResponseDto>>(
    PAYMENT_API_ENDPOINTS.ALLOCATE(id),
    payload
  );

  return response.data.data;
}
