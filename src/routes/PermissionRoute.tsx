import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAnyPermission } from '../hooks/usePermission';
import { AppRoute } from './routeConstants';

export function PermissionRoute({ permissions }: { readonly permissions: readonly string[] }) {
  const location = useLocation();
  const allowed = useAnyPermission(permissions);

  if (!allowed) {
    return <Navigate to={AppRoute.AccessDenied} replace state={{ from: location }} />;
  }

  return <Outlet />;
}
