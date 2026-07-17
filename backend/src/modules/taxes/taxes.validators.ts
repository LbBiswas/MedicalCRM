import { z } from "zod";

export const taxIdParamsSchema = z.object({ id: z.string().uuid() }).strict();
export const activeTaxQuerySchema = z.object({ hospitalId: z.string().uuid().optional() }).strict();

export const createTaxSchema = z
  .object({
    hospitalId: z.string().uuid().optional(),
    taxCode: z.string().min(1).max(40),
    taxName: z.string().min(1).max(120),
    rate: z.number().min(0).max(100),
    description: z.string().max(500).optional(),
    active: z.boolean().default(true),
    effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    effectiveTo: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional()
  })
  .strict();

export const updateTaxSchema = createTaxSchema.partial().omit({ hospitalId: true, taxCode: true });

export type CreateTaxInput = z.infer<typeof createTaxSchema>;
export type UpdateTaxInput = z.infer<typeof updateTaxSchema>;
export type ActiveTaxQuery = z.infer<typeof activeTaxQuerySchema>;
