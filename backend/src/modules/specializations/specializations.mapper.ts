export function mapSpecialization(specialization: {
  id: string;
  hospitalId: string;
  departmentId: string;
  speciality: string;
  description: string | null;
  active: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  department: { id: string; name: string; active: boolean };
}) {
  return {
    id: specialization.id,
    hospitalId: specialization.hospitalId,
    departmentId: specialization.departmentId,
    code: specialization.speciality,
    name: specialization.speciality,
    speciality: specialization.speciality,
    nameSpecialization: specialization.speciality,
    nameSpecilization: specialization.speciality,
    description: specialization.description,
    active: specialization.active,
    status: specialization.active ? "ACTIVE" : "INACTIVE",
    createdAt: specialization.createdAt?.toISOString(),
    updatedAt: specialization.updatedAt?.toISOString(),
    departmentDTO: {
      id: specialization.department.id,
      name: specialization.department.name,
      active: specialization.department.active
    }
  };
}
