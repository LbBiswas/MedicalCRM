import { BillingSourceModule, ChargeSheetStatus } from "@prisma/client";
import { z } from "zod";

export const chargeSheetIdParamsSchema = z.object({ id: z.string().uuid() }).strict();

const optionalNullableUuid = z.string().uuid().nullable().optional();

export const chargeSheetItemSchema = z
  .object({
    serviceVersionId: z.string().uuid(),
    quantity: z.number().positive(),
    sourceReference: z.string().trim().min(1).max(120).optional()
  })
  .strict();

export const createChargeSheetSchema = z
  .object({
    patientId: z.string().uuid(),
    sourceDepartmentId: z.string().uuid().optional(),
    sourceModule: z.nativeEnum(BillingSourceModule),
    sourceReference: z.string().trim().min(1).max(120).optional(),
    items: z.array(chargeSheetItemSchema).min(1).max(100)
  })
  .strict();

export const updateChargeSheetSchema = z
  .object({
    sourceDepartmentId: optionalNullableUuid,
    sourceReference: z.string().trim().min(1).max(120).nullable().optional(),
    expectedVersion: z.number().int().min(1),
    items: z.array(chargeSheetItemSchema).min(1).max(100)
  })
  .strict();

export const chargeSheetVersionSchema = z
  .object({
    expectedVersion: z.number().int().min(1)
  })
  .strict();

export const searchChargeSheetsSchema = z
  .object({
    search: z.string().trim().min(1).max(120).optional(),
    patientId: z.string().uuid().optional(),
    sourceModule: z.nativeEnum(BillingSourceModule).optional(),
    status: z.nativeEnum(ChargeSheetStatus).optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20),
    sortBy: z.enum(["createdAt", "updatedAt", "chargeSheetNumber"]).default("createdAt"),
    sortDirection: z.enum(["asc", "desc"]).default("desc")
  })
  .strict();

export type CreateChargeSheetInput = z.infer<typeof createChargeSheetSchema>;
export type UpdateChargeSheetInput = z.infer<typeof updateChargeSheetSchema>;
export type SearchChargeSheetsInput = z.infer<typeof searchChargeSheetsSchema>;
export type ChargeSheetVersionInput = z.infer<typeof chargeSheetVersionSchema>;
