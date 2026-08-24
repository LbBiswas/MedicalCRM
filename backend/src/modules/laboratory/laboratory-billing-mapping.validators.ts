import { z } from "zod";

const labTestCodeIdentifier = z
  .string()
  .trim()
  .min(1)
  .max(60)
  .refine((value) => /^[A-Za-z0-9._-]+$/.test(value), "Use a valid lab test code");

export const laboratoryBillingMappingParamsSchema = z
  .object({
    testCode: labTestCodeIdentifier
  })
  .strict();

export const laboratoryBillingMappingResolutionQuerySchema = z
  .object({
    asOf: z.coerce.date().optional()
  })
  .strict();

const laboratoryBillingMappingDateRange = (
  input: { readonly effectiveFrom?: Date; readonly effectiveTo?: Date | null }
) => !input.effectiveFrom || !input.effectiveTo || input.effectiveFrom <= input.effectiveTo;

const laboratoryBillingMappingBaseSchema = z
  .object({
    billingServiceVersionId: z.string().uuid(),
    effectiveFrom: z.coerce.date().optional(),
    effectiveTo: z.coerce.date().nullable().optional()
  })
  .strict();

export const upsertLaboratoryBillingMappingSchema = laboratoryBillingMappingBaseSchema
  .extend({
    status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
    expectedVersion: z.number().int().min(1).optional()
  })
  .strict()
  .refine(laboratoryBillingMappingDateRange, {
    path: ["effectiveTo"],
    message: "effectiveTo must be greater than or equal to effectiveFrom"
  });

export const previewLaboratoryBillingMappingSchema = laboratoryBillingMappingBaseSchema
  .refine(laboratoryBillingMappingDateRange, {
    path: ["effectiveTo"],
    message: "effectiveTo must be greater than or equal to effectiveFrom"
  });

export const deactivateLaboratoryBillingMappingSchema = z
  .object({
    expectedVersion: z.number().int().min(1)
  })
  .strict();
