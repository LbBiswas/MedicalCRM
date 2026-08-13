import { ReceiptStatus } from "@prisma/client";
import { z } from "zod";

export const receiptIdParamsSchema = z.object({ id: z.string().uuid() }).strict();
export const receiptNumberParamsSchema = z
  .object({ receiptNumber: z.string().trim().min(1).max(60) })
  .strict();

export const createReceiptSchema = z
  .object({
    paymentId: z.string().uuid()
  })
  .strict();

export const reprintReceiptSchema = z
  .object({
    reason: z.string().trim().min(1).max(500).optional(),
    expectedVersion: z.number().int().min(1).optional()
  })
  .strict();

export const receiptLookupByPaymentSchema = z
  .object({
    paymentId: z.string().uuid()
  })
  .strict();

export const searchReceiptsSchema = z
  .object({
    search: z.string().trim().min(1).max(120).optional(),
    paymentId: z.string().uuid().optional(),
    invoiceId: z.string().uuid().optional(),
    status: z.nativeEnum(ReceiptStatus).optional(),
    issuedFrom: z.string().datetime().optional(),
    issuedTo: z.string().datetime().optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20),
    sortBy: z.enum(["createdAt", "issuedAt", "receiptNumber"]).default("createdAt"),
    sortDirection: z.enum(["asc", "desc"]).default("desc")
  })
  .strict();

export type CreateReceiptInput = z.infer<typeof createReceiptSchema>;
export type ReprintReceiptInput = z.infer<typeof reprintReceiptSchema>;
export type ReceiptLookupByPaymentInput = z.infer<typeof receiptLookupByPaymentSchema>;
export type SearchReceiptsInput = z.infer<typeof searchReceiptsSchema>;
