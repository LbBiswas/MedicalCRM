import { RefundStatus } from "@prisma/client";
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

export const refundIdParamsSchema = z.object({ id: z.string().uuid() }).strict();

export const createRefundSchema = z
  .object({
    paymentId: z.string().uuid(),
    amount: moneyAmountSchema,
    reason: z.string().trim().min(1).max(500),
    expectedPaymentVersion: z.number().int().min(1)
  })
  .strict();

export const refundLifecycleActionSchema = z
  .object({
    expectedVersion: z.number().int().min(1),
    reason: z.string().trim().min(1).max(500).optional(),
    status: z.nativeEnum(RefundStatus).optional()
  })
  .strict();

export const searchRefundsSchema = z
  .object({
    search: z.string().trim().min(1).max(120).optional(),
    paymentId: z.string().uuid().optional(),
    invoiceId: z.string().uuid().optional(),
    status: z.nativeEnum(RefundStatus).optional(),
    createdFrom: z.string().datetime().optional(),
    createdTo: z.string().datetime().optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20),
    sortBy: z.enum(["createdAt", "updatedAt", "refundNumber"]).default("createdAt"),
    sortDirection: z.enum(["asc", "desc"]).default("desc")
  })
  .strict();

export type CreateRefundInput = z.infer<typeof createRefundSchema>;
export type RefundLifecycleActionInput = z.infer<typeof refundLifecycleActionSchema>;
export type SearchRefundsInput = z.infer<typeof searchRefundsSchema>;
