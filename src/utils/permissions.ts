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
