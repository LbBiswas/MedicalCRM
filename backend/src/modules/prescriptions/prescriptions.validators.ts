import { z } from "zod";
import { PRESCRIPTION_LIMITS, PRESCRIPTION_STATUS } from "./prescriptions.constants";

const dateOnlyRegex = /^\d{4}-\d{2}-\d{2}$/;
const prescriptionStatusValues = Object.values(PRESCRIPTION_STATUS) as [string, ...string[]];

export const prescriptionStatusSchema = z.enum(prescriptionStatusValues);

const editablePrescriptionStatusSchema = z.enum([
  PRESCRIPTION_STATUS.DRAFT,
  PRESCRIPTION_STATUS.ACTIVE
]);

export const prescriptionIdParamsSchema = z.object({ id: z.string().uuid() }).strict();

export const patientPrescriptionParamsSchema = z.object({ id: z.string().uuid() }).strict();

export const patientPrescriptionApiParamsSchema = z
  .object({ patientId: z.string().uuid() })
  .strict();

export const prescriptionNumberParamsSchema = z
  .object({
    prescriptionNumber: z.string().min(1).max(PRESCRIPTION_LIMITS.PRESCRIPTION_NUMBER_MAX_LENGTH)
  })
  .strict();

export const prescriptionItemSchema = z
  .object({
    id: z.string().uuid().optional(),
    prescriptionId: z.string().uuid().optional(),
    lineNumber: z.number().int().positive(),
    medicineId: z.string().uuid().nullable().optional(),
    medicineName: z.string().min(1).max(PRESCRIPTION_LIMITS.MEDICINE_NAME_MAX_LENGTH),
    dosage: z.string().max(PRESCRIPTION_LIMITS.DOSAGE_MAX_LENGTH).nullable().optional(),
    frequency: z.string().max(PRESCRIPTION_LIMITS.FREQUENCY_MAX_LENGTH).nullable().optional(),
    duration: z.string().max(PRESCRIPTION_LIMITS.DURATION_MAX_LENGTH).nullable().optional(),
    quantity: z.number().positive().nullable().optional(),
    instructions: z.string().max(PRESCRIPTION_LIMITS.INSTRUCTIONS_MAX_LENGTH).nullable().optional(),
    dispensedQuantity: z.number().min(0).optional()
  })
  .strict();

export const prescriptionApiItemSchema = z
  .object({
    lineNumber: z.number().int().positive(),
    medicineId: z.string().uuid().nullable().optional(),
    medicineName: z.string().min(1).max(PRESCRIPTION_LIMITS.MEDICINE_NAME_MAX_LENGTH),
    dosage: z.string().max(PRESCRIPTION_LIMITS.DOSAGE_MAX_LENGTH).nullable().optional(),
    frequency: z.string().max(PRESCRIPTION_LIMITS.FREQUENCY_MAX_LENGTH).nullable().optional(),
    duration: z.string().max(PRESCRIPTION_LIMITS.DURATION_MAX_LENGTH).nullable().optional(),
    quantity: z.number().positive().nullable().optional(),
    instructions: z.string().max(PRESCRIPTION_LIMITS.INSTRUCTIONS_MAX_LENGTH).nullable().optional()
  })
  .strict();

const prescriptionItemsSchema = z
  .array(prescriptionItemSchema)
  .min(1)
  .max(PRESCRIPTION_LIMITS.MAX_ITEMS)
  .superRefine((items, context) => {
    const seenLineNumbers = new Set<number>();

    items.forEach((item, index) => {
      if (seenLineNumbers.has(item.lineNumber)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: "lineNumber must be unique within a prescription",
          path: [index, "lineNumber"]
        });
      }

      seenLineNumbers.add(item.lineNumber);
    });
  });

export const createPrescriptionSchema = z
  .object({
    hospitalId: z.string().uuid(),
    patientId: z.string().uuid(),
    doctorId: z.string().uuid(),
    encounterId: z.string().uuid().optional(),
    medicalRecordId: z.string().uuid().optional(),
    status: editablePrescriptionStatusSchema.default(PRESCRIPTION_STATUS.DRAFT),
    notes: z.string().max(PRESCRIPTION_LIMITS.NOTES_MAX_LENGTH).optional(),
    prescribedAt: z.string().datetime().optional(),
    createdBy: z.string().uuid(),
    items: prescriptionItemsSchema
  })
  .strict();

export const updatePrescriptionSchema = z
  .object({
    status: editablePrescriptionStatusSchema.optional(),
    notes: z.string().max(PRESCRIPTION_LIMITS.NOTES_MAX_LENGTH).optional(),
    prescribedAt: z.string().datetime().optional(),
    items: prescriptionItemsSchema.optional()
  })
  .strict();

export const cancelPrescriptionSchema = z
  .object({
    cancelledBy: z.string().uuid(),
    cancellationReason: z.string().min(1).max(PRESCRIPTION_LIMITS.CANCELLATION_REASON_MAX_LENGTH)
  })
  .strict();

export const createPrescriptionApiSchema = createPrescriptionSchema
  .omit({ hospitalId: true, createdBy: true, items: true })
  .extend({
    status: editablePrescriptionStatusSchema.optional(),
    items: z
      .array(prescriptionApiItemSchema)
      .min(1)
      .max(PRESCRIPTION_LIMITS.MAX_ITEMS)
      .superRefine((items, context) => {
        const lineNumbers = new Set<number>();
        items.forEach((item, index) => {
          if (lineNumbers.has(item.lineNumber)) {
            context.addIssue({
              code: z.ZodIssueCode.custom,
              message: "lineNumber must be unique within a prescription",
              path: [index, "lineNumber"]
            });
          }
          lineNumbers.add(item.lineNumber);
        });
      })
  })
  .strict();

export const updatePrescriptionApiSchema = updatePrescriptionSchema
  .omit({ items: true })
  .extend({
    expectedVersion: z.number().int().min(1),
    items: z
      .array(prescriptionApiItemSchema)
      .min(1)
      .max(PRESCRIPTION_LIMITS.MAX_ITEMS)
      .superRefine((items, context) => {
        const lineNumbers = new Set<number>();
        items.forEach((item, index) => {
          if (lineNumbers.has(item.lineNumber)) {
            context.addIssue({
              code: z.ZodIssueCode.custom,
              message: "lineNumber must be unique within a prescription",
              path: [index, "lineNumber"]
            });
          }
          lineNumbers.add(item.lineNumber);
        });
      })
      .optional()
  })
  .strict();

export const cancelPrescriptionApiSchema = cancelPrescriptionSchema
  .omit({ cancelledBy: true })
  .extend({ expectedVersion: z.number().int().min(1) })
  .strict();

export const patientPrescriptionSearchQuerySchema = z
  .object({
    hospitalId: z.string().uuid(),
    status: prescriptionStatusSchema.optional(),
    dateFrom: z.string().regex(dateOnlyRegex, "Date must be YYYY-MM-DD").optional(),
    dateTo: z.string().regex(dateOnlyRegex, "Date must be YYYY-MM-DD").optional(),
    page: z.coerce.number().int().min(0).default(0),
    size: z.coerce.number().int().min(1).max(100).default(20)
  })
  .strict();

export const prescriptionSearchApiQuerySchema = z
  .object({
    patientId: z.string().uuid().optional(),
    doctorId: z.string().uuid().optional(),
    status: prescriptionStatusSchema.optional(),
    dateFrom: z.coerce.date().optional(),
    dateTo: z.coerce.date().optional(),
    page: z.coerce.number().int().min(0).default(0),
    size: z.coerce.number().int().min(1).max(100).default(20)
  })
  .strict();

export const patientPrescriptionHistoryApiQuerySchema = prescriptionSearchApiQuerySchema
  .omit({ patientId: true })
  .strict();

export type PrescriptionItemInput = z.infer<typeof prescriptionItemSchema>;
export type CreatePrescriptionInput = z.infer<typeof createPrescriptionSchema>;
export type UpdatePrescriptionInput = z.infer<typeof updatePrescriptionSchema>;
export type CancelPrescriptionInput = z.infer<typeof cancelPrescriptionSchema>;
export type PatientPrescriptionSearchQueryInput = z.infer<
  typeof patientPrescriptionSearchQuerySchema
>;
export type CreatePrescriptionApiInput = z.infer<typeof createPrescriptionApiSchema>;
export type UpdatePrescriptionApiInput = z.infer<typeof updatePrescriptionApiSchema>;
export type CancelPrescriptionApiInput = z.infer<typeof cancelPrescriptionApiSchema>;
export type PrescriptionSearchApiQueryInput = z.infer<typeof prescriptionSearchApiQuerySchema>;
export type PatientPrescriptionHistoryApiQueryInput = z.infer<
  typeof patientPrescriptionHistoryApiQuerySchema
>;
