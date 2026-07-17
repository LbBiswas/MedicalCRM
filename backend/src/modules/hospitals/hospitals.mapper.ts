type HospitalRecord = {
  id: string;
  hospitalCode: string;
  name: string;
  legalName: string | null;
  registrationNumber: string | null;
  gstNumber: string | null;
  phone: string | null;
  email: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string;
  timezone: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
};

export function mapHospital(hospital: HospitalRecord) {
  return {
    id: hospital.id,
    hospitalCode: hospital.hospitalCode,
    name: hospital.name,
    legalName: hospital.legalName,
    registrationNumber: hospital.registrationNumber,
    gstNumber: hospital.gstNumber,
    phone: hospital.phone,
    email: hospital.email,
    addressLine1: hospital.addressLine1,
    addressLine2: hospital.addressLine2,
    city: hospital.city,
    state: hospital.state,
    postalCode: hospital.postalCode,
    country: hospital.country,
    timezone: hospital.timezone,
    status: hospital.status,
    createdAt: hospital.createdAt.toISOString(),
    updatedAt: hospital.updatedAt.toISOString()
  };
}

export function mapUserHospital(membership: {
  id: string;
  userId: string;
  employeeId: string | null;
  hospital: { id: string; hospitalCode: string; name: string };
  roles: { role: { code: string; name: string } }[];
}) {
  return {
    id: membership.id,
    userId: membership.userId,
    hospitalId: membership.hospital.id,
    hospitalCode: membership.hospital.hospitalCode,
    hospitalName: membership.hospital.name,
    employeeId: membership.employeeId,
    roles: membership.roles.map((membershipRole) => membershipRole.role.code)
  };
}
