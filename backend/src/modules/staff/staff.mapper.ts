export function mapStaff(staff: {
  id: string;
  hospitalId: string;
  userId: string;
  departmentId: string | null;
  employeeId: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  roleLabel: string | null;
  joinDate: Date | null;
  status: string;
}) {
  return {
    id: staff.id,
    hospitalId: staff.hospitalId,
    userId: staff.userId,
    departmentId: staff.departmentId,
    employeeId: staff.employeeId,
    firstName: staff.firstName,
    lastName: staff.lastName,
    fullName: `${staff.firstName} ${staff.lastName}`,
    phone: staff.phone,
    roleLabel: staff.roleLabel,
    joinDate: staff.joinDate?.toISOString().slice(0, 10) ?? null,
    status: staff.status
  };
}
