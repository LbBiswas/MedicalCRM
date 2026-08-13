import { z } from "zod";

const upperNoSpaces = (value: string): string => value.replace(/\s+/g, "").toUpperCase();
const normalizedPhone = (value: string): string => value.replace(/[^\d]/g, "");
const emptyToUndefined = (value: unknown): unknown =>
  value === "" || value === null ? undefined : value;

const patientStatusSchema = z.enum(["active", "inactive", "deceased"]);

const patientDocumentSchema = z
  .object({
    documentTypeCode: z.string().min(1).max(60).transform(upperNoSpaces),
    documentNumber: z.string().min(1).max(80).transform(upperNoSpaces),
    hospitalId: z.string().uuid().optional(),
    isVerified: z.boolean().default(false),
    verifiedBy: z.string().uuid().optional(),
    verifiedAt: z.string().datetime().optional(),
    fileId: z.string().uuid().optional()
  })
  .strict()
  .superRefine((document, context) => {
    const validators: Record<string, RegExp> = {
      PAN: /^[A-Z]{5}[0-9]{4}[A-Z]$/,
      AADHAAR: /^\d{12}$/,
      PASSPORT: /^[A-Z][0-9]{7}$/
    };
    const validator = validators[document.documentTypeCode];
    if (validator && !validator.test(document.documentNumber)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["documentNumber"],
        message: `Invalid ${document.documentTypeCode} document number`
      });
    }
  });

const patientPayloadSchema = z
  .object({
    hospitalId: z.string().uuid(),
    patientId: z.string().min(1).max(40).optional(),
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
    email: z.preprocess(emptyToUndefined, z.string().email().max(255).optional()),
    phone: z
      .string()
      .min(1)
      .transform(normalizedPhone)
      .pipe(z.string().regex(/^\d{10,15}$/, "Phone must contain 10-15 digits")),
    dateOfBirth: z.coerce.date().max(new Date(), "Date of birth must not be in the future"),
    genderCode: z.string().min(1).max(40).transform(upperNoSpaces),
    address: z.preprocess(emptyToUndefined, z.string().max(2000).optional()),
    emergencyContact: z.preprocess(emptyToUndefined, z.string().max(160).optional()),
    emergencyPhone: z.preprocess(
      emptyToUndefined,
      z
        .string()
        .transform(normalizedPhone)
        .pipe(z.string().regex(/^\d{10,15}$/, "Emergency phone must contain 10-15 digits"))
        .optional()
    ),
    bloodTypeCode: z.preprocess(
      emptyToUndefined,
      z.string().max(40).transform(upperNoSpaces).optional()
    ),
    allergies: z.preprocess(emptyToUndefined, z.string().max(4000).optional()),
    medicalHistory: z.preprocess(emptyToUndefined, z.string().max(4000).optional()),
    status: patientStatusSchema.default("active")
  })
  .strict();

export const patientIdParamsSchema = z.object({ id: z.string().uuid() }).strict();

export const patientSearchSchema = z
  .object({
    hospitalId: z.string().uuid(),
    search: z.string().max(120).optional(),
    genderCode: z.string().max(40).transform(upperNoSpaces).optional(),
    status: patientStatusSchema.optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20),
    sort: z.array(z.string().max(80)).default(["createdAt,desc"])
  })
  .strict();

export const patientRegisterSchema = z
  .object({
    patientPayload: patientPayloadSchema,
    patientDocumentPayload: z.array(patientDocumentSchema).default([])
  })
  .strict();

export const patientUpdateSchema = z
  .object({
    patientPayload: patientPayloadSchema.omit({ hospitalId: true }).partial(),
    patientDocumentPayload: z.array(patientDocumentSchema).min(1).optional()
  })
  .strict();

export type PatientSearchInput = z.infer<typeof patientSearchSchema>;
export type PatientRegisterInput = z.infer<typeof patientRegisterSchema>;
export type PatientUpdateInput = z.infer<typeof patientUpdateSchema>;
export type PatientPayloadInput = z.infer<typeof patientPayloadSchema>;
export type PatientDocumentInput = z.infer<typeof patientDocumentSchema>;
