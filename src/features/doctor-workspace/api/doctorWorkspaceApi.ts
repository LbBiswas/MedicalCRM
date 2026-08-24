import { apiClient, unwrapApiResponse } from '../../../services/apiClient';
import type {
  ApiPage,
  ConsultationStartResponse,
  ConsultationUpdatePayload,
  CreateConsultationPrescriptionPayload,
  DoctorClinicalHistory,
  DoctorAppointmentSearchFilters,
  DoctorPatientSearchFilters,
  DoctorWorkspaceAppointment,
  DoctorWorkspaceIdentity,
  DoctorWorkspacePatient,
  MedicalRecordSummary,
  PrescriptionSummary,
  StartConsultationPayload,
} from '../types';

export const doctorWorkspaceApi = {
  async getMe(): Promise<DoctorWorkspaceIdentity> {
    return unwrapApiResponse(await apiClient.get('/doctor-workspace/me'));
  },

  async searchAppointments(
    filters: DoctorAppointmentSearchFilters
  ): Promise<ApiPage<DoctorWorkspaceAppointment>> {
    return unwrapApiResponse(await apiClient.post('/doctor-workspace/appointments/search', filters));
  },

  async getAppointment(appointmentNumber: string): Promise<DoctorWorkspaceAppointment> {
    return unwrapApiResponse(
      await apiClient.get(`/doctor-workspace/appointments/${encodeURIComponent(appointmentNumber)}`)
    );
  },

  async searchPatients(filters: DoctorPatientSearchFilters): Promise<ApiPage<DoctorWorkspacePatient>> {
    return unwrapApiResponse(await apiClient.post('/doctor-workspace/patients/search', filters));
  },

  async getPatient(patientNumber: string): Promise<DoctorWorkspacePatient> {
    return unwrapApiResponse(
      await apiClient.get(`/doctor-workspace/patients/${encodeURIComponent(patientNumber)}`)
    );
  },

  async startConsultation(
    appointmentNumber: string,
    payload: StartConsultationPayload = {}
  ): Promise<ConsultationStartResponse> {
    return unwrapApiResponse(
      await apiClient.post(
        `/doctor-workspace/appointments/${encodeURIComponent(appointmentNumber)}/consultation/start`,
        payload
      )
    );
  },

  async getConsultation(medicalRecordId: string): Promise<MedicalRecordSummary> {
    return unwrapApiResponse(
      await apiClient.get(`/doctor-workspace/consultations/${encodeURIComponent(medicalRecordId)}`)
    );
  },

  async saveConsultation(
    medicalRecordId: string,
    payload: ConsultationUpdatePayload
  ): Promise<MedicalRecordSummary> {
    return unwrapApiResponse(
      await apiClient.patch(
        `/doctor-workspace/consultations/${encodeURIComponent(medicalRecordId)}`,
        payload
      )
    );
  },

  async finalizeConsultation(
    medicalRecordId: string,
    payload: ConsultationUpdatePayload
  ): Promise<MedicalRecordSummary> {
    return unwrapApiResponse(
      await apiClient.post(
        `/doctor-workspace/consultations/${encodeURIComponent(medicalRecordId)}/finalize`,
        payload
      )
    );
  },

  async createConsultationPrescription(
    medicalRecordId: string,
    payload: CreateConsultationPrescriptionPayload
  ): Promise<PrescriptionSummary> {
    return unwrapApiResponse(
      await apiClient.post(
        `/doctor-workspace/consultations/${encodeURIComponent(medicalRecordId)}/prescriptions`,
        payload
      )
    );
  },

  async getClinicalHistory(patientNumber: string): Promise<DoctorClinicalHistory> {
    return unwrapApiResponse(
      await apiClient.get(
        `/doctor-workspace/patients/${encodeURIComponent(patientNumber)}/clinical-history`
      )
    );
  },
};
