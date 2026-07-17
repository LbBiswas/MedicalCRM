import { z } from "zod";

export const appointmentStatuses = ["scheduled", "checked_in", "completed", "cancelled", "no_show"] as const;
export const appointmentStatusSchema = z.enum(appointmentStatuses);

const dateOnlyRegex = /^\d{4}-\d{2}-\d{2}$/;
const timeRegex = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

export const appointmentIdParamsSchema = z.object({ id: z.string().uuid() }).strict();

export const appointmentDateCountParamsSchema = z
  .object({
    hospitalId: z.string().uuid(),
    date: z.string().regex(dateOnlyRegex, "Date must be YYYY-MM-DD")
  })
  .strict();

export const appointmentStatusCountParamsSchema = appointmentDateCountParamsSchema
  .extend({ status: appointmentStatusSchema })
  .strict();

export const appointmentMonthStatusCountParamsSchema = z
  .object({
    hospitalId: z.string().uuid(),
    year: z.coerce.number().int().min(2000).max(2100),
    month: z.coerce.number().int().min(1).max(12)
  })
  .strict();

export const appointmentSearchSchema = z
  .object({
    hospitalId: z.string().uuid(),
    appointmentDate: z.string().regex(dateOnlyRegex, "Date must be YYYY-MM-DD").optional(),
    status: appointmentStatusSchema.optional(),
    search: z.string().max(120).optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20),
    sort: z.array(z.string().max(80)).default(["appointmentTime,asc"])
  })
  .strict();

export const appointmentRegisterSchema = z
  .object({
    hospitalId: z.string().uuid(),
    patientId: z.string().uuid(),
    doctorId: z.string().uuid(),
    departmentId: z.string().uuid().optional(),
    specializationId: z.string().uuid().optional(),
    appointmentDate: z.string().regex(dateOnlyRegex, "Date must be YYYY-MM-DD"),
    appointmentTime: z.string().regex(timeRegex, "Time must be HH:mm or HH:mm:ss"),
    appointmentStatusCode: appointmentStatusSchema.default("scheduled"),
    durationMinutes: z.number().int().min(5).max(480).default(15),
    reason: z.string().min(1).max(500),
    notes: z.string().max(2000).optional()
  })
  .strict();

export const appointmentUpdateSchema = appointmentRegisterSchema
  .omit({ hospitalId: true })
  .partial()
  .extend({ status: appointmentStatusSchema.optional() })
  .strict();

export const appointmentCancelSchema = z
  .object({
    cancellationReason: z.string().min(1).max(1000)
  })
  .strict();

export type AppointmentSearchInput = z.infer<typeof appointmentSearchSchema>;
export type AppointmentRegisterInput = z.infer<typeof appointmentRegisterSchema>;
export type AppointmentUpdateInput = z.infer<typeof appointmentUpdateSchema>;
export type AppointmentCancelInput = z.infer<typeof appointmentCancelSchema>;
export type AppointmentStatus = z.infer<typeof appointmentStatusSchema>;
