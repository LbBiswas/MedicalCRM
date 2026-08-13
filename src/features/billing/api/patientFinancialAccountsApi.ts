import { axiosInstance } from '../../../services/axiosInstance';
import { PFA_API_ENDPOINTS } from '../constants';
import type {
  BillingApiResponse,
  PaginatedPatientFinancialAccountsDto,
  PatientFinancialAccountDto,
  PatientFinancialAccountSearchParams,
} from '../types';

export async function searchPatientFinancialAccounts(
  params: PatientFinancialAccountSearchParams
): Promise<PaginatedPatientFinancialAccountsDto> {
  const response = await axiosInstance.post<
    BillingApiResponse<PaginatedPatientFinancialAccountsDto>
  >(PFA_API_ENDPOINTS.SEARCH, params);

  return response.data.data;
}

export async function getPatientFinancialAccount(id: string): Promise<PatientFinancialAccountDto> {
  const response = await axiosInstance.get<BillingApiResponse<PatientFinancialAccountDto>>(
    PFA_API_ENDPOINTS.DETAIL(id)
  );

  return response.data.data;
}

export async function getPatientFinancialAccountByPatient(
  patientId: string
): Promise<PatientFinancialAccountDto> {
  const response = await axiosInstance.get<BillingApiResponse<PatientFinancialAccountDto>>(
    PFA_API_ENDPOINTS.BY_PATIENT(patientId)
  );

  return response.data.data;
}
