import type { ReactNode } from 'react';
import { useAnyPermission } from '../../hooks/usePermission';

interface PermissionGuardProps {
  permissions: readonly string[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function PermissionGuard({ permissions, children, fallback = null }: PermissionGuardProps) {
  const allowed = useAnyPermission(permissions);
  return allowed ? <>{children}</> : <>{fallback}</>;
}
