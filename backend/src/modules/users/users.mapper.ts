type UserWithMemberships = {
  id: string;
  username: string;
  email: string;
  phone: string | null;
  fullName: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  memberships: {
    id: string;
    hospitalId: string;
    employeeId: string | null;
    status: string;
    hospital: { hospitalCode: string; name: string };
    roles: { role: { id: string; code: string; name: string } }[];
  }[];
};

export function mapUser(user: UserWithMemberships) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    phone: user.phone,
    fullName: user.fullName,
    status: user.status,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    hospitals: user.memberships.map((membership) => ({
      id: membership.id,
      hospitalId: membership.hospitalId,
      hospitalCode: membership.hospital.hospitalCode,
      hospitalName: membership.hospital.name,
      employeeId: membership.employeeId,
      status: membership.status,
      roles: membership.roles.map((membershipRole) => membershipRole.role)
    }))
  };
}
