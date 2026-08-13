import type {
  EncounterStatus,
  EncounterType,
  MedicalRecordStatus,
  RecordType
} from "./medical-records.types";

export interface CreateMedicalRecordRequest {
  readonly hospitalId: string;
  readonly patientId: string;
  readonly doctorId: string;
  readonly appointmentId?: string;
  readonly encounterId?: string;
  readonly recordType: RecordType;
  readonly diagnosis: string;
  readonly treatment: string;
  readonly notes?: string;
  readonly recordDate: string;
}

export interface UpdateMedicalRecordRequest {
  readonly diagnosis?: string;
  readonly treatment?: string;
  readonly notes?: string;
  readonly status?: MedicalRecordStatus;
}

export interface MedicalRecordResponse {
  readonly id: string;
  readonly hospitalId: string;
  readonly patientId: string;
  readonly doctorId: string;
  readonly appointmentId: string | null;
  readonly encounterId: string | null;
  readonly recordType: RecordType;
  readonly diagnosis: string;
  readonly treatment: string;
  readonly notes: string | null;
  readonly recordDate: string;
  readonly status: MedicalRecordStatus;
  readonly version: number;
  readonly parentRecordId: string | null;
  readonly lockedAt: string | null;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface MedicalRecordListResponse {
  readonly content: readonly MedicalRecordResponse[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}

export interface EncounterInternalDTO {
  readonly id: string;
  readonly hospitalId: string;
  readonly encounterNumber: string;
  readonly patientId: string;
  readonly doctorId: string | null;
  readonly appointmentId: string | null;
  readonly encounterType: EncounterType;
  readonly status: EncounterStatus;
}

export interface EncounterResponseDTO extends EncounterInternalDTO {
  readonly chiefComplaint: string | null;
  readonly startedAt: string;
  readonly closedAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}
