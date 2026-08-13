import { axiosInstance } from '../../../services/axiosInstance';
import { CHARGE_SHEET_API_ENDPOINTS } from '../constants';
import type {
  BillingApiResponse,
  ChargeSheetVersionDto,
  CreateChargeSheetDto,
  ChargeSheetResponseDto,
  PaginatedChargeSheetsDto,
  SearchChargeSheetsDto,
  UpdateChargeSheetDto,
} from '../types';

export async function searchChargeSheets(
  params: SearchChargeSheetsDto
): Promise<PaginatedChargeSheetsDto> {
  const response = await axiosInstance.post<BillingApiResponse<PaginatedChargeSheetsDto>>(
    CHARGE_SHEET_API_ENDPOINTS.SEARCH,
    params
  );

  return response.data.data;
}

export async function getChargeSheet(id: string): Promise<ChargeSheetResponseDto> {
  const response = await axiosInstance.get<BillingApiResponse<ChargeSheetResponseDto>>(
    CHARGE_SHEET_API_ENDPOINTS.DETAIL(id)
  );

  return response.data.data;
}

export async function createChargeSheet(
  payload: CreateChargeSheetDto
): Promise<ChargeSheetResponseDto> {
  const response = await axiosInstance.post<BillingApiResponse<ChargeSheetResponseDto>>(
    CHARGE_SHEET_API_ENDPOINTS.CREATE,
    payload
  );

  return response.data.data;
}

export async function updateChargeSheet(
  id: string,
  payload: UpdateChargeSheetDto
): Promise<ChargeSheetResponseDto> {
  const response = await axiosInstance.put<BillingApiResponse<ChargeSheetResponseDto>>(
    CHARGE_SHEET_API_ENDPOINTS.UPDATE(id),
    payload
  );

  return response.data.data;
}

export async function submitChargeSheet(
  id: string,
  payload: ChargeSheetVersionDto
): Promise<ChargeSheetResponseDto> {
  const response = await axiosInstance.patch<BillingApiResponse<ChargeSheetResponseDto>>(
    CHARGE_SHEET_API_ENDPOINTS.SUBMIT(id),
    payload
  );

  return response.data.data;
}

export async function verifyChargeSheet(
  id: string,
  payload: ChargeSheetVersionDto
): Promise<ChargeSheetResponseDto> {
  const response = await axiosInstance.patch<BillingApiResponse<ChargeSheetResponseDto>>(
    CHARGE_SHEET_API_ENDPOINTS.VERIFY(id),
    payload
  );

  return response.data.data;
}

export async function postChargeSheet(
  id: string,
  payload: ChargeSheetVersionDto
): Promise<ChargeSheetResponseDto> {
  const response = await axiosInstance.patch<BillingApiResponse<ChargeSheetResponseDto>>(
    CHARGE_SHEET_API_ENDPOINTS.POST(id),
    payload
  );

  return response.data.data;
}

export async function deleteChargeSheet(
  id: string,
  payload: ChargeSheetVersionDto
): Promise<ChargeSheetResponseDto> {
  const response = await axiosInstance.delete<BillingApiResponse<ChargeSheetResponseDto>>(
    CHARGE_SHEET_API_ENDPOINTS.DELETE(id),
    { data: payload }
  );

  return response.data.data;
}
