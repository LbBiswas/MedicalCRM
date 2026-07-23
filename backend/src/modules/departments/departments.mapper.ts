export function mapDepartment(department: {
  id: string;
  hospitalId: string;
  deptCode: string;
  name: string;
  description: string | null;
  location: string | null;
  phone: string | null;
  headDoctorId: string | null;
  active: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}) {
  return {
    id: department.id,
    hospitalId: department.hospitalId,
    deptCode: department.deptCode,
    code: department.deptCode,
    name: department.name,
    description: department.description,
    location: department.location,
    phone: department.phone,
    headDoctorId: department.headDoctorId,
    active: department.active,
    status: department.active ? "ACTIVE" : "INACTIVE",
    createdAt: department.createdAt?.toISOString(),
    updatedAt: department.updatedAt?.toISOString(),
    deletedAt: department.deletedAt?.toISOString() ?? null,
    departmentDTO: {
      id: department.id,
      name: department.name,
      active: department.active
    }
  };
}
