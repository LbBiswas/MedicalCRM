import React, { createContext, useEffect, useMemo, useState } from 'react';
import {
  getCurrentUserRequest,
  loginRequest,
  logoutRequest,
  type AuthUser,
} from '../services/auth';
import { clearCurrentHospitalId, setCurrentHospitalId } from '../utils/hospitalManager';

export interface AuthContextValue {
  isAuthenticated: boolean;
  isLoading: boolean;
  token: string | null;
  user: AuthUser | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AUTH_TOKEN_KEY = 'authToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const AUTH_USER_KEY = 'authUser';

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const clearSessionState = () => {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);

  sessionStorage.removeItem('userName');
  sessionStorage.removeItem('userFullName');
  sessionStorage.removeItem('userEmail');
  sessionStorage.removeItem('userId');
  sessionStorage.removeItem('hospitalCode');
  sessionStorage.removeItem('hospitalId');
  sessionStorage.removeItem('selectedHospitalId');
  clearCurrentHospitalId();
};

const syncSessionState = (user: AuthUser) => {
  sessionStorage.setItem('userName', user.username);
  sessionStorage.setItem('userFullName', user.fullName);
  sessionStorage.setItem('userEmail', user.email);
  sessionStorage.setItem('userId', user.id);
  const primaryHospital = user.hospitals?.[0];
  if (primaryHospital) {
    setCurrentHospitalId(primaryHospital.hospitalId);
    sessionStorage.setItem('hospitalId', primaryHospital.hospitalId);
    sessionStorage.setItem('selectedHospitalId', primaryHospital.hospitalId);
    sessionStorage.setItem('hospitalCode', primaryHospital.hospitalId);
  }
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem(AUTH_TOKEN_KEY));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem(AUTH_TOKEN_KEY);
      const storedUser = localStorage.getItem(AUTH_USER_KEY);

      if (!storedToken) {
        clearSessionState();
        setIsLoading(false);
        return;
      }

      try {
        if (storedUser) {
          syncSessionState(JSON.parse(storedUser) as AuthUser);
        }
        const response = await getCurrentUserRequest();
        const nextUser = response.data.user;
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
        syncSessionState(nextUser);
        setToken(storedToken);
        setUser(nextUser);
      } catch {
        clearSessionState();
        setToken(null);
        setUser(null);
        if (storedUser) {
          localStorage.removeItem(AUTH_USER_KEY);
        }
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (username: string, password: string) => {
    const response = await loginRequest(username, password);

    const nextToken = response.data.accessToken || response.data.token;
    const nextRefreshToken = response.data.refreshToken;
    const nextUser = response.data.user;

    localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, nextRefreshToken);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));

    syncSessionState(nextUser);

    setToken(nextToken);
    setUser(nextUser);
  };

  const logout = async () => {
    const currentToken = localStorage.getItem(AUTH_TOKEN_KEY);

    try {
      if (currentToken) {
        await logoutRequest();
      }
    } catch {
      // Ignore logout transport errors for local development.
    } finally {
      clearSessionState();
      setToken(null);
      setUser(null);
    }
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: !!token && !!user,
      isLoading,
      token,
      user,
      login,
      logout,
    }),
    [isLoading, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
