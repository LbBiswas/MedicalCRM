import { BillingApprovalStatus, BillingCatalogStatus } from "@prisma/client";
import { z } from "zod";

export const searchBillingServiceVersionsSchema = z
  .object({
    search: z.string().trim().min(1).max(120).optional(),
    serviceName: z.string().trim().min(1).max(200).optional(),
    serviceCode: z.string().trim().min(1).max(50).optional(),
    category: z.string().trim().min(1).max(100).optional(),
    approvalStatus: z.nativeEnum(BillingApprovalStatus).default(BillingApprovalStatus.APPROVED),
    status: z.nativeEnum(BillingCatalogStatus).default(BillingCatalogStatus.ACTIVE),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20),
    sortBy: z
      .enum(["serviceName", "serviceCode", "category", "price", "effectiveFrom"])
      .default("serviceName"),
    sortDirection: z.enum(["asc", "desc"]).default("asc")
  })
  .strict();

export type SearchBillingServiceVersionsInput = z.infer<typeof searchBillingServiceVersionsSchema>;
