import { AdjustmentStatus } from "@prisma/client";
import { z } from "zod";

export const adjustmentIdParamsSchema = z.object({ id: z.string().uuid() }).strict();

export const createAdjustmentSchema = z
  .object({
    originalTransactionId: z.string().uuid(),
    amount: z.number().positive(),
    reason: z.string().trim().min(1).max(500)
  })
  .strict();

export const searchAdjustmentsSchema = z
  .object({
    search: z.string().trim().min(1).max(120).optional(),
    originalTransactionId: z.string().uuid().optional(),
    status: z.nativeEnum(AdjustmentStatus).optional(),
    createdFrom: z.string().datetime().optional(),
    createdTo: z.string().datetime().optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20),
    sortBy: z.enum(["createdAt", "updatedAt", "adjustmentNumber"]).default("createdAt"),
    sortDirection: z.enum(["asc", "desc"]).default("desc")
  })
  .strict();

export type CreateAdjustmentInput = z.infer<typeof createAdjustmentSchema>;
export type SearchAdjustmentsInput = z.infer<typeof searchAdjustmentsSchema>;
