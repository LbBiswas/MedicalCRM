import { getCurrentHospitalId } from '../../utils/hospitalManager';
import type { DoctorAppointmentSearchFilters, DoctorPatientSearchFilters } from './types';

const hospitalKey = () => getCurrentHospitalId() ?? 'no-hospital';

export const doctorWorkspaceQueryKeys = {
  root: ['doctorWorkspace'] as const,
  me: () => [...doctorWorkspaceQueryKeys.root, 'me', hospitalKey()] as const,
  appointments: (filters: DoctorAppointmentSearchFilters) =>
    [...doctorWorkspaceQueryKeys.root, 'appointments', hospitalKey(), filters] as const,
  appointment: (appointmentNumber: string) =>
    [...doctorWorkspaceQueryKeys.root, 'appointment', hospitalKey(), appointmentNumber] as const,
  patients: (filters: DoctorPatientSearchFilters) =>
    [...doctorWorkspaceQueryKeys.root, 'patients', hospitalKey(), filters] as const,
  patient: (patientNumber: string) =>
    [...doctorWorkspaceQueryKeys.root, 'patient', hospitalKey(), patientNumber] as const,
  consultationEntry: (appointmentNumber: string) =>
    [...doctorWorkspaceQueryKeys.root, 'consultation-entry', hospitalKey(), appointmentNumber] as const,
  consultation: (medicalRecordId: string) =>
    [...doctorWorkspaceQueryKeys.root, 'consultation', hospitalKey(), medicalRecordId] as const,
  clinicalHistory: (patientNumber: string) =>
    [...doctorWorkspaceQueryKeys.root, 'clinical-history', hospitalKey(), patientNumber] as const,
};
