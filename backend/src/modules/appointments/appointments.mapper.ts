import type {
  Appointment,
  Department,
  DoctorProfile,
  Patient,
  Specialization
} from "@prisma/client";

type AppointmentWithRelations = Appointment & {
  readonly patient: Pick<Patient, "id" | "patientId" | "firstName" | "lastName">;
  readonly doctor: Pick<DoctorProfile, "id" | "doctorCode" | "firstName" | "lastName">;
  readonly department: Pick<Department, "id" | "name"> | null;
  readonly specialization: Pick<Specialization, "id" | "speciality"> | null;
};

export function mapAppointment(appointment: AppointmentWithRelations) {
  return {
    id: appointment.id,
    hospitalId: appointment.hospitalId,
    appointmentNumber: appointment.appointmentNumber,
    visitNumber: appointment.appointmentNumber,
    patientId: appointment.patientId,
    doctorId: appointment.doctorId,
    departmentId: appointment.departmentId,
    specializationId: appointment.specializationId,
    appointmentDate: appointment.appointmentDate.toISOString().slice(0, 10),
    appointmentTime: appointment.appointmentTime.toISOString().slice(11, 19),
    durationMinutes: appointment.durationMinutes,
    status: appointment.status,
    appointmentStatusCode: appointment.status,
    visitType: "OPD",
    reason: appointment.reason,
    chiefComplaint: appointment.reason,
    priority: null,
    referralSource: null,
    notes: appointment.notes ?? "",
    cancellationReason: appointment.cancellationReason,
    cancelledAt: appointment.cancelledAt?.toISOString() ?? null,
    patientDTO: {
      id: appointment.patient.id,
      patientId: appointment.patient.patientId,
      firstName: appointment.patient.firstName,
      lastName: appointment.patient.lastName,
      fullName: `${appointment.patient.firstName} ${appointment.patient.lastName}`
    },
    doctorDTO: {
      id: appointment.doctor.id,
      doctorCode: appointment.doctor.doctorCode,
      firstName: appointment.doctor.firstName,
      lastName: appointment.doctor.lastName,
      fullName: `${appointment.doctor.firstName} ${appointment.doctor.lastName}`
    },
    departmentDTO: appointment.department
      ? { id: appointment.department.id, name: appointment.department.name }
      : null,
    specializationDTO: appointment.specialization
      ? { id: appointment.specialization.id, speciality: appointment.specialization.speciality }
      : null,
    createdAt: appointment.createdAt.toISOString(),
    updatedAt: appointment.updatedAt.toISOString()
  };
}
