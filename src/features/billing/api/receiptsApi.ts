import { axiosInstance } from '../../../services/axiosInstance';
import { RECEIPT_API_ENDPOINTS } from '../constants';
import type {
  BillingApiResponse,
  CreateReceiptDto,
  PaginatedReceiptsDto,
  ReceiptResponseDto,
  ReprintReceiptDto,
  SearchReceiptsDto,
} from '../types';

export async function searchReceipts(params: SearchReceiptsDto): Promise<PaginatedReceiptsDto> {
  const response = await axiosInstance.post<BillingApiResponse<PaginatedReceiptsDto>>(
    RECEIPT_API_ENDPOINTS.SEARCH,
    params
  );

  return response.data.data;
}

export async function getReceipt(id: string): Promise<ReceiptResponseDto> {
  const response = await axiosInstance.get<BillingApiResponse<ReceiptResponseDto>>(
    RECEIPT_API_ENDPOINTS.DETAIL(id)
  );

  return response.data.data;
}

export async function createReceipt(payload: CreateReceiptDto): Promise<ReceiptResponseDto> {
  const response = await axiosInstance.post<BillingApiResponse<ReceiptResponseDto>>(
    RECEIPT_API_ENDPOINTS.CREATE,
    payload
  );

  return response.data.data;
}

export async function reprintReceipt(
  id: string,
  payload: ReprintReceiptDto
): Promise<ReceiptResponseDto> {
  const response = await axiosInstance.post<BillingApiResponse<ReceiptResponseDto>>(
    RECEIPT_API_ENDPOINTS.REPRINT(id),
    payload
  );

  return response.data.data;
}
