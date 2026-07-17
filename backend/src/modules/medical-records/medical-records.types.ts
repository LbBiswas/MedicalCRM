import type {
  ENCOUNTER_STATUS,
  ENCOUNTER_TYPE,
  MEDICAL_RECORD_STATUS,
  RECORD_TYPE
} from "./medical-records.constants";

export type EncounterStatus = (typeof ENCOUNTER_STATUS)[keyof typeof ENCOUNTER_STATUS];
export type MedicalRecordStatus =
  (typeof MEDICAL_RECORD_STATUS)[keyof typeof MEDICAL_RECORD_STATUS];
export type RecordType = (typeof RECORD_TYPE)[keyof typeof RECORD_TYPE];
export type EncounterType = (typeof ENCOUNTER_TYPE)[keyof typeof ENCOUNTER_TYPE];

export interface MedicalRecordSearchFilters {
  readonly hospitalId: string;
  readonly patientId?: string;
  readonly doctorId?: string;
  readonly appointmentId?: string;
  readonly encounterId?: string;
  readonly recordType?: RecordType;
  readonly status?: MedicalRecordStatus;
  readonly dateFrom?: Date;
  readonly dateTo?: Date;
  readonly skip: number;
  readonly take: number;
}

export interface EncounterSearchFilters {
  readonly hospitalId: string;
  readonly patientId?: string;
  readonly doctorId?: string;
  readonly appointmentId?: string;
  readonly status?: EncounterStatus;
  readonly skip: number;
  readonly take: number;
}
