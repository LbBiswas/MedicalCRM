import axios, { type AxiosError } from 'axios';
import { apiConfig } from '@/config';

export const httpClient = axios.create({
  baseURL: apiConfig.baseUrl,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: apiConfig.timeoutMs,
});

httpClient.interceptors.request.use((config) => config);

httpClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      return Promise.reject(error);
    }

    if (error.response?.status === 403) {
      return Promise.reject(error);
    }

    if (error.response?.status && error.response.status >= 500) {
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);
