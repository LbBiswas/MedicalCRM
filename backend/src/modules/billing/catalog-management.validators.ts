import { BillingCatalogStatus } from "@prisma/client";
import { z } from "zod";

const serviceCodePatternSchema = z
  .string()
  .trim()
  .min(2)
  .max(50)
  .transform((value) => value.toUpperCase())
  .refine((value) => /^[A-Z0-9][A-Z0-9-]*$/.test(value), {
    message: "Service code must use uppercase letters, numbers, and hyphens"
  });

const moneyAmountSchema = z
  .number()
  .nonnegative()
  .refine((value) => Number.isFinite(value), { message: "Price must be a finite number" })
  .refine((value) => Number.isInteger(value * 100), {
    message: "Price cannot exceed two decimal places"
  });

const effectiveDateRange = (
  value: { effectiveFrom: string; effectiveTo?: string },
  context: z.RefinementCtx
) => {
  if (!value.effectiveTo) return;
  const from = Date.parse(value.effectiveFrom);
  const to = Date.parse(value.effectiveTo);
  if (Number.isFinite(from) && Number.isFinite(to) && to < from) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["effectiveTo"],
      message: "Effective To must be greater than or equal to Effective From"
    });
  }
};

export const billingServiceCodeParamsSchema = z
  .object({ serviceCode: serviceCodePatternSchema })
  .strict();
export const billingServiceVersionParamsSchema = billingServiceCodeParamsSchema
  .extend({
    versionNumber: z.coerce.number().int().min(1)
  })
  .strict();

export const searchBillingServicesSchema = z
  .object({
    search: z.string().trim().min(1).max(120).optional(),
    category: z.string().trim().min(1).max(100).optional(),
    status: z.nativeEnum(BillingCatalogStatus).optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20),
    sortBy: z
      .enum(["serviceCode", "serviceName", "category", "createdAt", "updatedAt"])
      .default("serviceName"),
    sortDirection: z.enum(["asc", "desc"]).default("asc")
  })
  .strict();

export const billingPendingApprovalSummaryQuerySchema = z
  .object({
    categories: z
      .string()
      .trim()
      .min(1)
      .transform((value) => value.split(",").map((category) => category.trim().toUpperCase()))
      .refine(
        (categories) =>
          categories.length > 0 &&
          categories.every((category) => category === "RADIOLOGY" || category === "LABORATORY"),
        { message: "Only RADIOLOGY and LABORATORY pending approval summaries are supported" }
      )
  })
  .strict();

export const createBillingServiceSchema = z
  .object({
    serviceCode: serviceCodePatternSchema,
    serviceName: z.string().trim().min(2).max(200),
    category: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .transform((value) => value.toUpperCase())
  })
  .strict();

export const updateBillingServiceSchema = z
  .object({
    serviceName: z.string().trim().min(2).max(200).optional(),
    category: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .transform((value) => value.toUpperCase())
      .optional()
  })
  .strict()
  .refine((value) => value.serviceName !== undefined || value.category !== undefined, {
    message: "At least one editable field is required"
  });

export const createBillingServiceVersionSchema = z
  .object({
    price: moneyAmountSchema,
    unit: z
      .string()
      .trim()
      .min(1)
      .max(50)
      .transform((value) => value.toUpperCase()),
    effectiveFrom: z.string().datetime(),
    effectiveTo: z.string().datetime().optional()
  })
  .strict()
  .superRefine(effectiveDateRange);

export const rejectBillingServiceVersionSchema = z
  .object({
    reason: z.string().trim().min(3).max(500)
  })
  .strict();

export type SearchBillingServicesInput = z.infer<typeof searchBillingServicesSchema>;
export type BillingPendingApprovalSummaryQueryInput = z.infer<
  typeof billingPendingApprovalSummaryQuerySchema
>;
export type CreateBillingServiceInput = z.infer<typeof createBillingServiceSchema>;
export type UpdateBillingServiceInput = z.infer<typeof updateBillingServiceSchema>;
export type CreateBillingServiceVersionInput = z.infer<typeof createBillingServiceVersionSchema>;
export type RejectBillingServiceVersionInput = z.infer<typeof rejectBillingServiceVersionSchema>;
