import { useQuery } from '@tanstack/react-query';
import { doctorWorkspaceApi } from '../api/doctorWorkspaceApi';
import { doctorWorkspaceQueryKeys } from '../queryKeys';
import type { DoctorPatientSearchFilters } from '../types';

export const DEFAULT_DOCTOR_PATIENT_FILTERS: DoctorPatientSearchFilters = {
  page: 0,
  size: 20,
  sort: ['lastName,asc', 'firstName,asc'],
};

export function useDoctorPatients(filters: DoctorPatientSearchFilters) {
  return useQuery({
    queryKey: doctorWorkspaceQueryKeys.patients(filters),
    queryFn: () => doctorWorkspaceApi.searchPatients(filters),
  });
}

export function useDoctorPatient(patientNumber?: string) {
  return useQuery({
    queryKey: doctorWorkspaceQueryKeys.patient(patientNumber ?? ''),
    queryFn: () => doctorWorkspaceApi.getPatient(patientNumber ?? ''),
    enabled: Boolean(patientNumber),
    retry: false,
  });
}

export function useDoctorClinicalHistory(patientNumber?: string) {
  return useQuery({
    queryKey: doctorWorkspaceQueryKeys.clinicalHistory(patientNumber ?? ''),
    queryFn: () => doctorWorkspaceApi.getClinicalHistory(patientNumber ?? ''),
    enabled: Boolean(patientNumber),
    retry: false,
  });
}
