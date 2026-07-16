import axios from 'axios';
import { API_BASE_URL } from './config';

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  roles: string[];
}

interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: AuthUser;
  };
}

const authClient = axios.create({
  baseURL: API_BASE_URL,
});

// export const loginRequest = async (username: string, password: string) => {
//   const response = await authClient.post<AuthResponse>('/auth/login', { username, password });
//   return response.data;
// };

export const loginRequest = async (username: string, password: string) => {
  const response = await authClient.post<AuthResponse>(
    '/auth/login',
    { username, password }
  );

  console.log(response.data);

  return response.data;
};

export const getCurrentUserRequest = async (token: string) => {
  const response = await authClient.get<{ success: boolean; data: { user: AuthUser } }>('/auth/me', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const logoutRequest = async (token: string) => {
  const response = await authClient.post(
    '/auth/logout',
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};
