import { useAuth } from '../context/useAuth';
import { hasAnyPermission, hasPermission } from '../utils/permissions';

export function usePermission(permission: string) {
  const { user } = useAuth();
  return hasPermission(user, permission);
}

export function useAnyPermission(permissions: readonly string[]) {
  const { user } = useAuth();
  return hasAnyPermission(user, permissions);
}
