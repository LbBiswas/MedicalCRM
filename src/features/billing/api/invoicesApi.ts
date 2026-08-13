import { axiosInstance } from '../../../services/axiosInstance';
import { INVOICE_API_ENDPOINTS } from '../constants';
import type {
  BillingApiResponse,
  CreateInvoiceFromChargeSheetDto,
  InvoiceActionDto,
  InvoiceResponseDto,
  PaginatedInvoicesDto,
  SearchInvoicesDto,
} from '../types';

export async function searchInvoices(params: SearchInvoicesDto): Promise<PaginatedInvoicesDto> {
  const response = await axiosInstance.post<BillingApiResponse<PaginatedInvoicesDto>>(
    INVOICE_API_ENDPOINTS.SEARCH,
    params
  );

  return response.data.data;
}

export async function getInvoice(id: string): Promise<InvoiceResponseDto> {
  const response = await axiosInstance.get<BillingApiResponse<InvoiceResponseDto>>(
    INVOICE_API_ENDPOINTS.DETAIL(id)
  );

  return response.data.data;
}

export async function createInvoiceFromChargeSheet(
  payload: CreateInvoiceFromChargeSheetDto
): Promise<InvoiceResponseDto> {
  const response = await axiosInstance.post<BillingApiResponse<InvoiceResponseDto>>(
    INVOICE_API_ENDPOINTS.CREATE_FROM_CHARGE_SHEET,
    payload
  );

  return response.data.data;
}

export async function cancelInvoice(
  id: string,
  payload: InvoiceActionDto
): Promise<InvoiceResponseDto> {
  const response = await axiosInstance.patch<BillingApiResponse<InvoiceResponseDto>>(
    INVOICE_API_ENDPOINTS.CANCEL(id),
    payload
  );

  return response.data.data;
}
