import type { ApiSuccess, AuthLoginData, AuthUserDto } from '../types/api';
import { axiosInstance, publicAxiosInstance } from './axiosInstance';

export type AuthUser = AuthUserDto;

type AuthResponse = ApiSuccess<AuthLoginData>;

export const loginRequest = async (username: string, password: string, hospitalId?: string) => {
  const response = await publicAxiosInstance.post<AuthResponse>('/auth/login', {
    username,
    password,
    hospitalId,
  });
  return response.data;
};

export const getCurrentUserRequest = async () => {
  const response = await axiosInstance.get<ApiSuccess<{ user: AuthUser }>>('/auth/me');

  return response.data;
};

export const logoutRequest = async () => {
  const response = await axiosInstance.post('/auth/logout', {});

  return response.data;
};

export const refreshTokenRequest = async (refreshToken: string) => {
  const response = await publicAxiosInstance.post<
    ApiSuccess<{ accessToken: string; refreshToken: string }>
  >('/auth/refresh', { refreshToken });
  return response.data;
};
