export function mapDoctor(doctor: {
  id: string;
  hospitalId: string;
  userId: string | null;
  departmentId: string;
  doctorCode: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  experienceYears: number;
  consultationCharge: { toString(): string };
  active: boolean;
  department?: { id: string; name: string; active: boolean };
  degrees?: {
    id: string;
    degreeName: string;
    institute: string;
    yearOfPassing: number;
    licenseCode: string;
  }[];
  specializations?: { specialization: { id: string; speciality: string } }[];
  availability?: {
    id: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    slotMinutes: number;
    active: boolean;
  }[];
  leaves?: {
    id: string;
    leaveStart: Date;
    leaveEnd: Date;
    reason: string | null;
    status: string;
  }[];
}) {
  return {
    id: doctor.id,
    hospitalId: doctor.hospitalId,
    userId: doctor.userId,
    departmentId: doctor.departmentId,
    doctorCode: doctor.doctorCode,
    firstName: doctor.firstName,
    lastName: doctor.lastName,
    fullName: `${doctor.firstName} ${doctor.lastName}`,
    email: doctor.email,
    phone: doctor.phone,
    experienceYears: doctor.experienceYears,
    consultationCharge: Number(doctor.consultationCharge.toString()),
    active: doctor.active,
    departmentDTO: doctor.department
      ? { id: doctor.department.id, name: doctor.department.name, active: doctor.department.active }
      : null,
    degrees: doctor.degrees ?? [],
    specializations:
      doctor.specializations?.map((item) => ({
        id: item.specialization.id,
        speciality: item.specialization.speciality,
        nameSpecialization: item.specialization.speciality,
        nameSpecilization: item.specialization.speciality
      })) ?? [],
    availability: doctor.availability ?? [],
    leaves:
      doctor.leaves?.map((leave) => ({
        id: leave.id,
        leaveStart: leave.leaveStart.toISOString(),
        leaveEnd: leave.leaveEnd.toISOString(),
        reason: leave.reason,
        status: leave.status
      })) ?? []
  };
}
