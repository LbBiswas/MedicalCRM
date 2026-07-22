import type { AxiosResponse } from 'axios';
import { axiosInstance } from './axiosInstance';
import type { ApiEnvelope } from '../types/apiFoundation';

export const apiClient = axiosInstance;

export const unwrapApiResponse = <TData>(response: AxiosResponse<ApiEnvelope<TData> | TData>): TData => {
  const payload = response.data;
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as ApiEnvelope<TData>).data;
  }
  return payload as TData;
};
