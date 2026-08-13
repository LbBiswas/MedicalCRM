import type { AuthUserRecord } from "./auth.repository";

export function mapUserProfile(user: AuthUserRecord) {
  const access = collectMembershipAccess(user);

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    phone: user.phone,
    fullName: user.fullName,
    status: user.status,
    lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
    roles: access.roles,
    permissions: access.permissions,
    hospitals: user.memberships
      .filter(
        (membership) => membership.status === "active" && membership.hospital.status === "active"
      )
      .map((membership) => ({
        id: membership.id,
        userId: user.id,
        hospitalId: membership.hospital.id,
        hospitalCode: membership.hospital.hospitalCode,
        hospitalName: membership.hospital.name,
        employeeId: membership.employeeId,
        roles: membership.roles.map((membershipRole) => membershipRole.role.code)
      }))
  };
}

export function collectMembershipAccess(user: AuthUserRecord, hospitalId?: string) {
  const memberships = user.memberships.filter(
    (membership) =>
      membership.status === "active" &&
      membership.hospital.status === "active" &&
      !membership.hospital.deletedAt &&
      (!hospitalId ||
        membership.hospitalId === hospitalId ||
        membership.hospital.hospitalCode === hospitalId)
  );
  const roles = new Set<string>();
  const permissions = new Set<string>();

  for (const membership of memberships) {
    for (const membershipRole of membership.roles) {
      roles.add(membershipRole.role.code);
      for (const rolePermission of membershipRole.role.permissions) {
        permissions.add(rolePermission.permission.code);
      }
    }
  }

  return {
    roles: Array.from(roles),
    permissions: Array.from(permissions)
  };
}
