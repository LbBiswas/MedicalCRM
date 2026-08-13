import { LedgerEventType } from "@prisma/client";
import { z } from "zod";

const moneyAmountSchema = z
  .number()
  .refine((value) => Number.isFinite(value), {
    message: "Amount must be a finite number"
  })
  .refine((value) => Number.isInteger(value * 100), {
    message: "Amount cannot exceed two decimal places"
  });
const sourceAggregateSchema = z.string().trim().min(1).max(80);
const correlationIdSchema = z.string().trim().min(1).max(100);
const currencyCodeSchema = z
  .string()
  .trim()
  .regex(/^[A-Z]{3}$/, "Currency code must be a 3-letter ISO code");

export const ledgerSourceParamsSchema = z
  .object({
    sourceAggregate: sourceAggregateSchema,
    sourceAggregateId: z.string().uuid()
  })
  .strict();

export const ledgerIdParamsSchema = z.object({ id: z.string().uuid() }).strict();

export const recordLedgerEventSchema = z
  .object({
    pfaId: z.string().uuid(),
    paymentId: z.string().uuid().optional(),
    invoiceId: z.string().uuid().optional(),
    sourceAggregate: sourceAggregateSchema,
    sourceAggregateId: z.string().uuid(),
    eventType: z.nativeEnum(LedgerEventType),
    amount: moneyAmountSchema,
    currencyCode: currencyCodeSchema.default("INR"),
    correlationId: correlationIdSchema.optional(),
    metadata: z.record(z.unknown()).optional()
  })
  .strict();

export const searchLedgerSchema = z
  .object({
    pfaId: z.string().uuid().optional(),
    paymentId: z.string().uuid().optional(),
    invoiceId: z.string().uuid().optional(),
    sourceAggregate: sourceAggregateSchema.optional(),
    sourceAggregateId: z.string().uuid().optional(),
    eventType: z.nativeEnum(LedgerEventType).optional(),
    correlationId: correlationIdSchema.optional(),
    eventFrom: z.string().datetime().optional(),
    eventTo: z.string().datetime().optional(),
    page: z.coerce.number().int().min(0).default(0),
    size: z.coerce.number().int().min(1).max(100).default(20),
    sortBy: z
      .enum(["createdAt", "updatedAt", "eventTimestamp", "eventType"])
      .default("eventTimestamp"),
    sortDirection: z.enum(["asc", "desc"]).default("desc")
  })
  .strict();

export type LedgerSourceParamsInput = z.infer<typeof ledgerSourceParamsSchema>;
export type LedgerIdParamsInput = z.infer<typeof ledgerIdParamsSchema>;
export type RecordLedgerEventInput = z.infer<typeof recordLedgerEventSchema>;
export type SearchLedgerInput = z.infer<typeof searchLedgerSchema>;
