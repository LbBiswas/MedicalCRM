import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL, API_BASE_URLN } from "./config";
import { getCurrentHospitalId } from "../utils/hospitalManager";
import { refreshTokenRequest } from "./auth";
import { normalizeApiError } from "./apiError";

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

// Main API instance
const axiosInstance = axios.create({
  baseURL: API_BASE_URL
});

// Secondary API instance for API_BASE_URLN
const axiosInstanceN = axios.create({
  baseURL: API_BASE_URLN
});

// Request Interceptor (shared)
const requestInterceptor = async (config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const hospitalId = getCurrentHospitalId();
  if (hospitalId) {
    config.headers['X-Hospital-Id'] = hospitalId;
  }
  return config;
};
axiosInstance.interceptors.request.use(requestInterceptor);
axiosInstanceN.interceptors.request.use(requestInterceptor);

// Response Interceptor to Handle 401 (shared)
let refreshPromise: Promise<string | null> | null = null;

const clearAuthState = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('authUser');
    sessionStorage.removeItem('userName');
    sessionStorage.removeItem('userFullName');
    sessionStorage.removeItem('userEmail');
    sessionStorage.removeItem('userId');
};

const refreshAccessToken = async (): Promise<string | null> => {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) return null;
  const response = await refreshTokenRequest(refreshToken);
  const nextAccessToken = response.data.accessToken;
  const nextRefreshToken = response.data.refreshToken;
  localStorage.setItem('authToken', nextAccessToken);
  localStorage.setItem('refreshToken', nextRefreshToken);
  return nextAccessToken;
};

const responseInterceptor = async (error: AxiosError) => {
  const originalRequest = error.config as RetriableRequestConfig | undefined;
  if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
    originalRequest._retry = true;
    try {
      refreshPromise = refreshPromise || refreshAccessToken();
      const nextToken = await refreshPromise;
      refreshPromise = null;
      if (nextToken) {
        originalRequest.headers.Authorization = `Bearer ${nextToken}`;
        return axiosInstance(originalRequest);
      }
    } catch {
      refreshPromise = null;
      clearAuthState();
    }
  }
  return Promise.reject(normalizeApiError(error));
};
axiosInstance.interceptors.response.use((response) => response, responseInterceptor);
axiosInstanceN.interceptors.response.use((response) => response, responseInterceptor);

export { axiosInstance, axiosInstanceN };
