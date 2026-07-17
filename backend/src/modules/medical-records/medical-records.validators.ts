import { z } from "zod";
import {
  ENCOUNTER_STATUS,
  ENCOUNTER_TYPE,
  MEDICAL_RECORD_LIMITS,
  MEDICAL_RECORD_STATUS,
  RECORD_TYPE
} from "./medical-records.constants";

const encounterStatusValues = Object.values(ENCOUNTER_STATUS) as [string, ...string[]];
const medicalRecordStatusValues = Object.values(MEDICAL_RECORD_STATUS) as [string, ...string[]];
const recordTypeValues = Object.values(RECORD_TYPE) as [string, ...string[]];
const encounterTypeValues = Object.values(ENCOUNTER_TYPE) as [string, ...string[]];

const dateOnlyRegex = /^\d{4}-\d{2}-\d{2}$/;

export const encounterStatusSchema = z.enum(encounterStatusValues);
export const medicalRecordStatusSchema = z.enum(medicalRecordStatusValues);
export const recordTypeSchema = z.enum(recordTypeValues);
export const encounterTypeSchema = z.enum(encounterTypeValues);

export const encounterCreateSchema = z
  .object({
    hospitalId: z.string().uuid(),
    encounterNumber: z.string().min(1).max(60),
    patientId: z.string().uuid(),
    doctorId: z.string().uuid().optional(),
    appointmentId: z.string().uuid().optional(),
    encounterType: encounterTypeSchema,
    status: encounterStatusSchema.default(ENCOUNTER_STATUS.OPEN),
    chiefComplaint: z.string().max(MEDICAL_RECORD_LIMITS.CHIEF_COMPLAINT_MAX_LENGTH).optional(),
    startedAt: z.string().datetime().optional(),
    closedAt: z.string().datetime().optional()
  })
  .strict();

export const medicalRecordCreateSchema = z
  .object({
    hospitalId: z.string().uuid(),
    patientId: z.string().uuid(),
    doctorId: z.string().uuid(),
    appointmentId: z.string().uuid().optional(),
    encounterId: z.string().uuid().optional(),
    recordType: recordTypeSchema,
    diagnosis: z.string().min(1).max(MEDICAL_RECORD_LIMITS.DIAGNOSIS_MAX_LENGTH),
    treatment: z.string().min(1).max(MEDICAL_RECORD_LIMITS.TREATMENT_MAX_LENGTH),
    notes: z.string().max(MEDICAL_RECORD_LIMITS.NOTES_MAX_LENGTH).optional(),
    recordDate: z.string().regex(dateOnlyRegex, "Record date must be YYYY-MM-DD"),
    status: medicalRecordStatusSchema.default(MEDICAL_RECORD_STATUS.DRAFT),
    version: z.number().int().min(1).default(1),
    parentRecordId: z.string().uuid().optional(),
    createdBy: z.string().uuid()
  })
  .strict();

export const medicalRecordUpdateSchema = z
  .object({
    diagnosis: z.string().min(1).max(MEDICAL_RECORD_LIMITS.DIAGNOSIS_MAX_LENGTH).optional(),
    treatment: z.string().min(1).max(MEDICAL_RECORD_LIMITS.TREATMENT_MAX_LENGTH).optional(),
    notes: z.string().max(MEDICAL_RECORD_LIMITS.NOTES_MAX_LENGTH).optional(),
    status: medicalRecordStatusSchema.optional()
  })
  .strict();

export const medicalRecordLockRequestSchema = z
  .object({
    lockedBy: z.string().uuid()
  })
  .strict();

export const medicalRecordAmendmentRequestSchema = medicalRecordCreateSchema
  .omit({ hospitalId: true, patientId: true, doctorId: true, appointmentId: true, encounterId: true })
  .extend({
    parentRecordId: z.string().uuid()
  })
  .strict();

export const medicalRecordSearchFiltersSchema = z
  .object({
    hospitalId: z.string().uuid(),
    patientId: z.string().uuid().optional(),
    doctorId: z.string().uuid().optional(),
    appointmentId: z.string().uuid().optional(),
    encounterId: z.string().uuid().optional(),
    recordType: recordTypeSchema.optional(),
    status: medicalRecordStatusSchema.optional(),
    dateFrom: z.string().regex(dateOnlyRegex).optional(),
    dateTo: z.string().regex(dateOnlyRegex).optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20)
  })
  .strict();

export const encounterSearchFiltersSchema = z
  .object({
    hospitalId: z.string().uuid(),
    patientId: z.string().uuid().optional(),
    doctorId: z.string().uuid().optional(),
    appointmentId: z.string().uuid().optional(),
    status: encounterStatusSchema.optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20)
  })
  .strict();

export type EncounterCreateInput = z.infer<typeof encounterCreateSchema>;
export type MedicalRecordCreateInput = z.infer<typeof medicalRecordCreateSchema>;
export type MedicalRecordUpdateInput = z.infer<typeof medicalRecordUpdateSchema>;
export type MedicalRecordSearchInput = z.infer<typeof medicalRecordSearchFiltersSchema>;
export type EncounterSearchInput = z.infer<typeof encounterSearchFiltersSchema>;
