import { useAuth } from '../context/useAuth';
import { hasAnyPermission, hasAnyRole, hasPermission, hasRole } from '../utils/permissions';

export function usePermission(permission: string) {
  const { user } = useAuth();
  return hasPermission(user, permission);
}

export function useAnyPermission(permissions: readonly string[]) {
  const { user } = useAuth();
  return hasAnyPermission(user, permissions);
}

export function useRole(role: string) {
  const { user } = useAuth();
  return hasRole(user, role);
}

export function useAnyRole(roles: readonly string[]) {
  const { user } = useAuth();
  return hasAnyRole(user, roles);
}
