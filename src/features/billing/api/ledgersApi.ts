import { axiosInstance } from '../../../services/axiosInstance';
import { LEDGER_API_ENDPOINTS } from '../constants';
import type {
  BillingApiResponse,
  LedgerResponseDto,
  PaginatedLedgersDto,
  SearchLedgersDto,
} from '../types';

export async function searchLedgers(params: SearchLedgersDto): Promise<PaginatedLedgersDto> {
  const response = await axiosInstance.get<BillingApiResponse<PaginatedLedgersDto>>(
    LEDGER_API_ENDPOINTS.SEARCH,
    { params }
  );

  return response.data.data;
}

export async function getLedger(id: string): Promise<LedgerResponseDto> {
  const response = await axiosInstance.get<BillingApiResponse<LedgerResponseDto>>(
    LEDGER_API_ENDPOINTS.DETAIL(id)
  );

  return response.data.data;
}
