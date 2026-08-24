import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { doctorWorkspaceApi } from '../api/doctorWorkspaceApi';
import { doctorWorkspaceQueryKeys } from '../queryKeys';
import type {
  ConsultationUpdatePayload,
  CreateConsultationPrescriptionPayload,
  MedicalRecordSummary,
  PrescriptionSummary,
} from '../types';

export function useDoctorConsultation(medicalRecordId?: string) {
  return useQuery({
    queryKey: doctorWorkspaceQueryKeys.consultation(medicalRecordId ?? ''),
    queryFn: () => doctorWorkspaceApi.getConsultation(medicalRecordId ?? ''),
    enabled: Boolean(medicalRecordId),
    retry: false,
  });
}

export function useSaveDoctorConsultation(medicalRecordId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ConsultationUpdatePayload) =>
      doctorWorkspaceApi.saveConsultation(medicalRecordId, payload),
    onSuccess: (record: MedicalRecordSummary) => {
      queryClient.setQueryData(doctorWorkspaceQueryKeys.consultation(medicalRecordId), record);
    },
  });
}

export function useFinalizeDoctorConsultation(medicalRecordId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ConsultationUpdatePayload) =>
      doctorWorkspaceApi.finalizeConsultation(medicalRecordId, payload),
    onSuccess: (record: MedicalRecordSummary) => {
      queryClient.setQueryData(doctorWorkspaceQueryKeys.consultation(medicalRecordId), record);
    },
  });
}

export function useCreateConsultationPrescription(
  medicalRecordId: string,
  patientNumber?: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateConsultationPrescriptionPayload) =>
      doctorWorkspaceApi.createConsultationPrescription(medicalRecordId, payload),
    onSuccess: (prescription: PrescriptionSummary) => {
      if (patientNumber) {
        queryClient.invalidateQueries({
          queryKey: doctorWorkspaceQueryKeys.clinicalHistory(patientNumber),
        });
      }
      if (prescription.medicalRecordId) {
        queryClient.invalidateQueries({
          queryKey: doctorWorkspaceQueryKeys.consultation(prescription.medicalRecordId),
        });
      }
    },
  });
}
