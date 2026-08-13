import type { AxiosResponse } from 'axios';
import { axiosInstance } from './axiosInstance';
import type { ApiEnvelope } from '../types/apiFoundation';

export const apiClient = axiosInstance;

export const unwrapApiResponse = <TData>(
  response: AxiosResponse<ApiEnvelope<TData> | TData>
): TData => {
  const payload = response.data;
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as ApiEnvelope<TData>).data;
  }
  return payload as TData;
};

export class ApiBaseService {
  protected async get<TData>(url: string, params?: Record<string, unknown>): Promise<TData> {
    return unwrapApiResponse(await apiClient.get<ApiEnvelope<TData> | TData>(url, { params }));
  }

  protected async post<TData, TPayload = unknown>(url: string, payload?: TPayload): Promise<TData> {
    return unwrapApiResponse(await apiClient.post<ApiEnvelope<TData> | TData>(url, payload));
  }

  protected async put<TData, TPayload = unknown>(url: string, payload?: TPayload): Promise<TData> {
    return unwrapApiResponse(await apiClient.put<ApiEnvelope<TData> | TData>(url, payload));
  }

  protected async patch<TData, TPayload = unknown>(
    url: string,
    payload?: TPayload
  ): Promise<TData> {
    return unwrapApiResponse(await apiClient.patch<ApiEnvelope<TData> | TData>(url, payload));
  }

  protected async delete<TData>(url: string): Promise<TData> {
    return unwrapApiResponse(await apiClient.delete<ApiEnvelope<TData> | TData>(url));
  }
}
