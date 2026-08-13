import { z } from "zod";

const serviceIdentifier = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .refine((value) => /^RSV[A-Za-z0-9-]+$/.test(value), "Use a valid radiology service number");

export const radiologyBillingMappingParamsSchema = z
  .object({
    id: serviceIdentifier
  })
  .strict();

export const radiologyBillingMappingResolutionQuerySchema = z
  .object({
    asOf: z.coerce.date().optional()
  })
  .strict();

export const upsertRadiologyBillingMappingSchema = z
  .object({
    billingServiceVersionId: z.string().uuid(),
    status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
    effectiveFrom: z.coerce.date().optional(),
    effectiveTo: z.coerce.date().nullable().optional(),
    expectedVersion: z.number().int().min(1).optional()
  })
  .strict()
  .refine(
    (input) =>
      !input.effectiveFrom || !input.effectiveTo || input.effectiveFrom <= input.effectiveTo,
    {
      path: ["effectiveTo"],
      message: "effectiveTo must be greater than or equal to effectiveFrom"
    }
  );

export const deactivateRadiologyBillingMappingSchema = z
  .object({
    expectedVersion: z.number().int().min(1)
  })
  .strict();
