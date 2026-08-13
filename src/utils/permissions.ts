import type { AuthUserDto } from '../types/api';

export const hasPermission = (user: AuthUserDto | null | undefined, permission: string): boolean =>
  Boolean(
    user?.permissions?.includes(permission) ||
    user?.roles?.includes('SUPER_ADMIN') ||
    user?.hospitals?.some((hospital) => hospital.roles.includes('SUPER_ADMIN'))
  );

export const hasAnyPermission = (
  user: AuthUserDto | null | undefined,
  permissions: readonly string[]
): boolean => permissions.some((permission) => hasPermission(user, permission));

export const hasRole = (user: AuthUserDto | null | undefined, role: string): boolean =>
  Boolean(
    user?.roles?.includes(role) ||
    user?.hospitals?.some((hospital) => hospital.roles.includes(role))
  );

export const hasAnyRole = (
  user: AuthUserDto | null | undefined,
  roles: readonly string[]
): boolean => roles.some((role) => hasRole(user, role));
