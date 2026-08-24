import { z } from "zod";
import { appointmentStatusSchema } from "../appointments/appointments.validators";
import { MEDICAL_RECORD_LIMITS } from "../medical-records/medical-records.constants";

const businessIdentifierSchema = z
  .string()
  .trim()
  .min(1)
  .max(60)
  .regex(/^[A-Za-z0-9-]+$/);

const dateOnlySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD");

export const doctorWorkspaceAppointmentStatuses = [
  "draft",
  "scheduled",
  "confirmed",
  "checked_in",
  "completed",
  "cancelled",
  "no_show"
] as const;

export const doctorPatientAccessAppointmentStatuses = [
  "scheduled",
  "confirmed",
  "checked_in"
] as const;

export const doctorWorkspaceAppointmentSearchSchema = z
  .object({
    appointmentDate: dateOnlySchema.optional(),
    dateFrom: dateOnlySchema.optional(),
    dateTo: dateOnlySchema.optional(),
    status: appointmentStatusSchema.optional(),
    search: z.string().trim().max(120).optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20),
    sort: z.array(z.string().max(80)).default(["appointmentDate,asc", "appointmentTime,asc"])
  })
  .strict();

export const doctorWorkspacePatientSearchSchema = z
  .object({
    search: z.string().trim().max(120).optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20),
    sort: z.array(z.string().max(80)).default(["lastName,asc", "firstName,asc"])
  })
  .strict();

export const doctorWorkspaceAppointmentParamsSchema = z
  .object({ appointmentNumber: businessIdentifierSchema })
  .strict();

export const doctorWorkspacePatientParamsSchema = z
  .object({ patientNumber: businessIdentifierSchema })
  .strict();

export const doctorWorkspaceConsultationStartBodySchema = z
  .object({
    chiefComplaint: z.string().trim().max(MEDICAL_RECORD_LIMITS.CHIEF_COMPLAINT_MAX_LENGTH).optional(),
    recordDate: dateOnlySchema.optional()
  })
  .strict();

export const doctorWorkspaceConsultationRecordParamsSchema = z
  .object({ medicalRecordId: z.string().uuid() })
  .strict();

export const doctorWorkspaceConsultationUpdateBodySchema = z
  .object({
    diagnosis: z.string().max(MEDICAL_RECORD_LIMITS.DIAGNOSIS_MAX_LENGTH).optional(),
    treatment: z.string().max(MEDICAL_RECORD_LIMITS.TREATMENT_MAX_LENGTH).optional(),
    notes: z.string().max(MEDICAL_RECORD_LIMITS.NOTES_MAX_LENGTH).optional(),
    expectedVersion: z.number().int().min(1)
  })
  .strict();

export const doctorWorkspaceConsultationFinalizeBodySchema =
  doctorWorkspaceConsultationUpdateBodySchema;

const prescriptionStatusSchema = z.enum(["DRAFT", "ACTIVE"]);

export const doctorWorkspacePrescriptionItemSchema = z
  .object({
    lineNumber: z.number().int().min(1),
    medicineId: z.string().uuid().nullable().optional(),
    medicineName: z.string().trim().min(1).max(255),
    dosage: z.string().trim().max(120).nullable().optional(),
    frequency: z.string().trim().max(120).nullable().optional(),
    duration: z.string().trim().max(120).nullable().optional(),
    quantity: z.number().positive().nullable().optional(),
    instructions: z.string().trim().max(1000).nullable().optional()
  })
  .strict();

export const doctorWorkspaceConsultationPrescriptionCreateBodySchema = z
  .object({
    status: prescriptionStatusSchema.default("ACTIVE"),
    notes: z.string().trim().max(2000).optional(),
    prescribedAt: z.string().datetime().optional(),
    items: z.array(doctorWorkspacePrescriptionItemSchema).min(1).max(50)
  })
  .strict();

export const doctorWorkspaceClinicalHistoryQuerySchema = z
  .object({
    page: z.coerce.number().int().min(0).default(0),
    size: z.coerce.number().int().min(1).max(100).default(20)
  })
  .strict();

export type DoctorWorkspaceAppointmentSearchInput = z.infer<
  typeof doctorWorkspaceAppointmentSearchSchema
>;
export type DoctorWorkspacePatientSearchInput = z.infer<typeof doctorWorkspacePatientSearchSchema>;
export type DoctorWorkspaceConsultationStartInput = z.infer<
  typeof doctorWorkspaceConsultationStartBodySchema
>;
export type DoctorWorkspaceConsultationUpdateInput = z.infer<
  typeof doctorWorkspaceConsultationUpdateBodySchema
>;
export type DoctorWorkspaceConsultationFinalizeInput = z.infer<
  typeof doctorWorkspaceConsultationFinalizeBodySchema
>;
export type DoctorWorkspaceConsultationPrescriptionCreateInput = z.infer<
  typeof doctorWorkspaceConsultationPrescriptionCreateBodySchema
>;
export type DoctorWorkspaceClinicalHistoryQueryInput = z.infer<
  typeof doctorWorkspaceClinicalHistoryQuerySchema
>;
