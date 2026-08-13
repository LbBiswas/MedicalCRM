import { AllocationStatus, PaymentMethod, PaymentStatus } from "@prisma/client";
import { z } from "zod";

const moneyAmountSchema = z
  .number()
  .positive()
  .refine((value) => Number.isFinite(value), {
    message: "Amount must be a finite number"
  })
  .refine((value) => Number.isInteger(value * 100), {
    message: "Amount cannot exceed two decimal places"
  });
const currencyCodeSchema = z
  .string()
  .trim()
  .regex(/^[A-Z]{3}$/, "Currency code must be a 3-letter ISO code");
const externalReferenceSchema = z.string().trim().min(1).max(120);

export const paymentIdParamsSchema = z.object({ id: z.string().uuid() }).strict();
export const allocationIdParamsSchema = z.object({ id: z.string().uuid() }).strict();

export const createPaymentSchema = z
  .object({
    pfaId: z.string().uuid(),
    invoiceId: z.string().uuid().optional(),
    currencyId: z.string().uuid().optional(),
    currencyCode: currencyCodeSchema.optional(),
    paymentMethod: z.nativeEnum(PaymentMethod),
    amount: moneyAmountSchema,
    paymentDate: z.string().datetime().optional(),
    externalReference: externalReferenceSchema.optional()
  })
  .strict();

export const allocatePaymentSchema = z
  .object({
    invoiceId: z.string().uuid(),
    amount: moneyAmountSchema,
    reason: z.string().trim().min(1).max(500).optional(),
    expectedPaymentVersion: z.number().int().min(1),
    expectedInvoiceVersion: z.number().int().min(1)
  })
  .strict();

export const createAllocationSchema = allocatePaymentSchema
  .extend({
    paymentId: z.string().uuid()
  })
  .strict();

export const paymentLifecycleActionSchema = z
  .object({
    expectedVersion: z.number().int().min(1),
    status: z.nativeEnum(PaymentStatus).optional(),
    reason: z.string().trim().min(1).max(500).optional()
  })
  .strict();

export const allocationLifecycleActionSchema = z
  .object({
    expectedVersion: z.number().int().min(1),
    status: z.nativeEnum(AllocationStatus).optional(),
    reason: z.string().trim().min(1).max(500).optional()
  })
  .strict();

export const searchAllocationsSchema = z
  .object({
    paymentId: z.string().uuid().optional(),
    invoiceId: z.string().uuid().optional(),
    status: z.nativeEnum(AllocationStatus).optional(),
    dateFrom: z.string().datetime().optional(),
    dateTo: z.string().datetime().optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20),
    sortBy: z
      .enum(["createdAt", "updatedAt", "allocationDate", "allocationNumber"])
      .default("createdAt"),
    sortDirection: z.enum(["asc", "desc"]).default("desc")
  })
  .strict();

export const searchPaymentsSchema = z
  .object({
    search: z.string().trim().min(1).max(120).optional(),
    pfaId: z.string().uuid().optional(),
    invoiceId: z.string().uuid().optional(),
    status: z.nativeEnum(PaymentStatus).optional(),
    paymentMethod: z.nativeEnum(PaymentMethod).optional(),
    dateFrom: z.string().datetime().optional(),
    dateTo: z.string().datetime().optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20),
    sortBy: z.enum(["createdAt", "updatedAt", "paymentDate", "paymentNumber"]).default("createdAt"),
    sortDirection: z.enum(["asc", "desc"]).default("desc")
  })
  .strict();

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
export type AllocatePaymentInput = z.infer<typeof allocatePaymentSchema>;
export type CreateAllocationInput = z.infer<typeof createAllocationSchema>;
export type PaymentLifecycleActionInput = z.infer<typeof paymentLifecycleActionSchema>;
export type AllocationLifecycleActionInput = z.infer<typeof allocationLifecycleActionSchema>;
export type SearchAllocationsInput = z.infer<typeof searchAllocationsSchema>;
export type SearchPaymentsInput = z.infer<typeof searchPaymentsSchema>;
