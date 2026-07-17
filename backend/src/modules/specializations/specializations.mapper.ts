export function mapSpecialization(specialization: {
  id: string;
  hospitalId: string;
  departmentId: string;
  speciality: string;
  description: string | null;
  active: boolean;
  department: { id: string; name: string; active: boolean };
}) {
  return {
    id: specialization.id,
    hospitalId: specialization.hospitalId,
    departmentId: specialization.departmentId,
    speciality: specialization.speciality,
    nameSpecialization: specialization.speciality,
    nameSpecilization: specialization.speciality,
    description: specialization.description,
    active: specialization.active,
    departmentDTO: {
      id: specialization.department.id,
      name: specialization.department.name,
      active: specialization.department.active
    }
  };
}
