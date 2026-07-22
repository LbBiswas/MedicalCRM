import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { RouteLoader } from '../components/shared/RouteLoader';
import { AppRoute } from './routeConstants';

export function ProtectedRoute() {
  const location = useLocation();
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <RouteLoader label="Restoring session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to={AppRoute.Login} replace state={{ from: location }} />;
  }

  return <Outlet />;
}
