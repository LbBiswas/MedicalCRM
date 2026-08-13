import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAnyRole } from '../hooks/usePermission';
import { AppRoute } from './routeConstants';

export function RoleRoute({ roles }: { readonly roles: readonly string[] }) {
  const location = useLocation();
  const allowed = useAnyRole(roles);

  if (!allowed) {
    return <Navigate to={AppRoute.AccessDenied} replace state={{ from: location }} />;
  }

  return <Outlet />;
}
