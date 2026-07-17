import { z } from "zod";

export const masterTypeParamsSchema = z.object({ type: z.string().min(1).max(80) }).strict();
export const masterIdParamsSchema = z.object({ id: z.string().uuid() }).strict();

export const listMastersSchema = z
  .object({
    hospitalId: z.string().uuid().optional(),
    active: z.coerce.boolean().optional()
  })
  .strict();

export const createMasterSchema = z
  .object({
    hospitalId: z.string().uuid().optional(),
    commonCode: z.string().min(1).max(80),
    commonDesc: z.string().min(1).max(160),
    parentCommonCode: z.string().max(80).optional(),
    commonSrlNo: z.number().int().min(0).default(0),
    editable: z.boolean().default(true),
    active: z.boolean().default(true),
    metadata: z.record(z.unknown()).default({})
  })
  .strict();

export const updateMasterSchema = createMasterSchema.partial().omit({ hospitalId: true });

export type CreateMasterInput = z.infer<typeof createMasterSchema>;
export type UpdateMasterInput = z.infer<typeof updateMasterSchema>;
export type ListMastersInput = z.infer<typeof listMastersSchema>;
