import { createContext, useMemo, type ReactNode } from 'react';
import { useAuth } from '../context/useAuth';
import { hasAnyPermission, hasPermission, hasRole } from '../utils/permissions';

interface PermissionContextValue {
  readonly can: (permission: string) => boolean;
  readonly canAny: (permissions: readonly string[]) => boolean;
  readonly hasRole: (role: string) => boolean;
}

export const PermissionContext = createContext<PermissionContextValue | undefined>(undefined);

export function PermissionProvider({ children }: { readonly children: ReactNode }) {
  const { user } = useAuth();

  const value = useMemo<PermissionContextValue>(
    () => ({
      can: (permission) => hasPermission(user, permission),
      canAny: (permissions) => hasAnyPermission(user, permissions),
      hasRole: (role) => hasRole(user, role),
    }),
    [user]
  );

  return <PermissionContext.Provider value={value}>{children}</PermissionContext.Provider>;
}
