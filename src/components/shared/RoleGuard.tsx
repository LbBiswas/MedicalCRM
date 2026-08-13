import type { ReactNode } from 'react';
import { useAnyRole } from '../../hooks/usePermission';

interface RoleGuardProps {
  readonly roles: readonly string[];
  readonly children: ReactNode;
  readonly fallback?: ReactNode;
}

export function RoleGuard({ roles, children, fallback = null }: RoleGuardProps) {
  const allowed = useAnyRole(roles);
  return allowed ? <>{children}</> : <>{fallback}</>;
}
