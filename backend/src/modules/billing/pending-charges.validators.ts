import { BillingSourceModule } from "@prisma/client";
import { z } from "zod";

export const pendingChargesParamsSchema = z
  .object({
    pfaId: z.string().trim().min(1).max(120)
  })
  .strict();

export const pendingChargesQuerySchema = z
  .object({
    department: z.string().uuid().optional(),
    status: z.string().trim().min(1).max(80).optional(),
    sourceModule: z.nativeEnum(BillingSourceModule).optional(),
    chargeNumber: z.string().trim().min(1).max(120).optional(),
    patient: z.string().uuid().optional(),
    pfa: z.string().trim().min(1).max(120).optional(),
    dateFrom: z.coerce.date().optional(),
    dateTo: z.coerce.date().optional(),
    groupBy: z
      .enum([
        "department",
        "sourceModule",
        "financialStatus",
        "chargeType",
        "service",
        "patient",
        "pfa"
      ])
      .default("department"),
    sortBy: z
      .enum(["department", "amount", "date", "status", "service", "chargeNumber"])
      .default("date"),
    sortDirection: z.enum(["asc", "desc"]).default("desc"),
    page: z.coerce.number().int().min(0).default(0),
    pageSize: z.coerce.number().int().min(1).max(100).default(20)
  })
  .strict();

export type PendingChargesParamsInput = z.infer<typeof pendingChargesParamsSchema>;
export type PendingChargesQueryInput = z.infer<typeof pendingChargesQuerySchema>;
