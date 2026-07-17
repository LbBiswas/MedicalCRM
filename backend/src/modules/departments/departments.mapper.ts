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
}) {
  return {
    id: department.id,
    hospitalId: department.hospitalId,
    deptCode: department.deptCode,
    name: department.name,
    description: department.description,
    location: department.location,
    phone: department.phone,
    headDoctorId: department.headDoctorId,
    active: department.active,
    departmentDTO: {
      id: department.id,
      name: department.name,
      active: department.active
    }
  };
}
