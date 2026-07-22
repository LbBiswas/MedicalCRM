import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { RouteLoader } from '../components/shared/RouteLoader';
import { AppRoute } from './routeConstants';

export function PublicRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <RouteLoader label="Restoring session..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={AppRoute.Dashboard} replace />;
  }

  return <>{children}</>;
}
