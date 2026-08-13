import type { Encounter, MedicalRecord } from "@prisma/client";
import type { EncounterResponseDTO, MedicalRecordResponse } from "./medical-records.dto";
import type {
  EncounterStatus,
  EncounterType,
  MedicalRecordStatus,
  RecordType
} from "./medical-records.types";

export function mapEncounter(encounter: Encounter): EncounterResponseDTO {
  return {
    id: encounter.id,
    hospitalId: encounter.hospitalId,
    encounterNumber: encounter.encounterNumber,
    patientId: encounter.patientId,
    doctorId: encounter.doctorId,
    appointmentId: encounter.appointmentId,
    encounterType: encounter.encounterType as EncounterType,
    status: encounter.status as EncounterStatus,
    chiefComplaint: encounter.chiefComplaint,
    startedAt: encounter.startedAt.toISOString(),
    closedAt: encounter.closedAt?.toISOString() ?? null,
    createdAt: encounter.createdAt.toISOString(),
    updatedAt: encounter.updatedAt.toISOString()
  };
}

export function mapMedicalRecord(record: MedicalRecord): MedicalRecordResponse {
  return {
    id: record.id,
    hospitalId: record.hospitalId,
    patientId: record.patientId,
    doctorId: record.doctorId,
    appointmentId: record.appointmentId,
    encounterId: record.encounterId,
    recordType: record.recordType as RecordType,
    diagnosis: record.diagnosis,
    treatment: record.treatment,
    notes: record.notes,
    recordDate: record.recordDate.toISOString().slice(0, 10),
    status: record.status as MedicalRecordStatus,
    version: record.version,
    parentRecordId: record.parentRecordId,
    lockedAt: record.lockedAt?.toISOString() ?? null,
    createdBy: record.createdBy,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString()
  };
}
