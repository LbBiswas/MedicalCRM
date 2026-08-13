import { InvoiceStatus } from "@prisma/client";
import { z } from "zod";

const invoiceIdentifierSchema = z
  .string()
  .trim()
  .min(1)
  .max(60)
  .refine(
    (value) => z.string().uuid().safeParse(value).success || /^INV[A-Z0-9-]*\d$/i.test(value),
    "Invoice identifier must be a UUID or invoice number"
  );

export const invoiceIdParamsSchema = z.object({ id: invoiceIdentifierSchema }).strict();

export const createInvoiceFromChargeSheetSchema = z
  .object({
    chargeSheetId: z.string().uuid()
  })
  .strict();

export const invoiceActionSchema = z
  .object({
    expectedVersion: z.number().int().min(1),
    reason: z.string().trim().min(1).max(500).optional()
  })
  .strict();

export const searchInvoicesSchema = z
  .object({
    search: z.string().trim().min(1).max(120).optional(),
    patientId: z.string().uuid().optional(),
    pfaId: z.string().uuid().optional(),
    status: z.nativeEnum(InvoiceStatus).optional(),
    dateFrom: z.string().datetime().optional(),
    dateTo: z.string().datetime().optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20),
    sortBy: z.enum(["createdAt", "updatedAt", "invoiceDate", "invoiceNumber"]).default("createdAt"),
    sortDirection: z.enum(["asc", "desc"]).default("desc")
  })
  .strict();

export type CreateInvoiceFromChargeSheetInput = z.infer<typeof createInvoiceFromChargeSheetSchema>;
export type InvoiceActionInput = z.infer<typeof invoiceActionSchema>;
export type SearchInvoicesInput = z.infer<typeof searchInvoicesSchema>;
