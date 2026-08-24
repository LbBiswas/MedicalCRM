import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { doctorWorkspaceApi } from '../api/doctorWorkspaceApi';
import { doctorWorkspaceQueryKeys } from '../queryKeys';
import type { DoctorAppointmentSearchFilters, StartConsultationPayload } from '../types';

export const DEFAULT_DOCTOR_APPOINTMENT_FILTERS: DoctorAppointmentSearchFilters = {
  page: 0,
  size: 20,
  sort: ['appointmentDate,asc', 'appointmentTime,asc'],
};

export function useDoctorAppointments(filters: DoctorAppointmentSearchFilters) {
  return useQuery({
    queryKey: doctorWorkspaceQueryKeys.appointments(filters),
    queryFn: () => doctorWorkspaceApi.searchAppointments(filters),
  });
}

export function useDoctorAppointment(appointmentNumber?: string) {
  return useQuery({
    queryKey: doctorWorkspaceQueryKeys.appointment(appointmentNumber ?? ''),
    queryFn: () => doctorWorkspaceApi.getAppointment(appointmentNumber ?? ''),
    enabled: Boolean(appointmentNumber),
    retry: false,
  });
}

export function useStartDoctorConsultation(appointmentNumber: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: StartConsultationPayload) =>
      doctorWorkspaceApi.startConsultation(appointmentNumber, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: doctorWorkspaceQueryKeys.appointment(appointmentNumber),
      });
    },
  });
}

