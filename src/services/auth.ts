import axios from 'axios';
import { API_BASE_URL } from './config';
import type { ApiSuccess, AuthLoginData, AuthUserDto } from '../types/api';
import { getCurrentHospitalId } from '../utils/hospitalManager';

export type AuthUser = AuthUserDto;

type AuthResponse = ApiSuccess<AuthLoginData>;

const authClient = axios.create({
  baseURL: API_BASE_URL,
});

export const loginRequest = async (username: string, password: string, hospitalId?: string) => {
  const response = await authClient.post<AuthResponse>(
    '/auth/login',
    { username, password, hospitalId }
  );
  return response.data;
};

export const getCurrentUserRequest = async (token: string) => {
  const hospitalId = getCurrentHospitalId();
  const response = await authClient.get<ApiSuccess<{ user: AuthUser }>>('/auth/me', {
    headers: {
      Authorization: `Bearer ${token}`,
      ...(hospitalId ? { 'X-Hospital-Id': hospitalId } : {}),
    },
  });

  return response.data;
};

export const logoutRequest = async (token: string) => {
  const hospitalId = getCurrentHospitalId();
  const response = await authClient.post(
    '/auth/logout',
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
        ...(hospitalId ? { 'X-Hospital-Id': hospitalId } : {}),
      },
    }
  );

  return response.data;
};

export const refreshTokenRequest = async (refreshToken: string) => {
  const response = await authClient.post<ApiSuccess<{ accessToken: string; refreshToken: string }>>(
    '/auth/refresh',
    { refreshToken }
  );
  return response.data;
};
