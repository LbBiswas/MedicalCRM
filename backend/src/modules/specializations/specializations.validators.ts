import { z } from "zod";

export const specializationIdParamsSchema = z.object({ id: z.string().uuid() }).strict();

export const specializationSearchSchema = z
  .object({
    hospitalId: z.string().uuid(),
    departmentId: z.string().uuid().optional(),
    search: z.string().max(100).optional(),
    active: z.boolean().optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20)
  })
  .strict();

export const specializationWriteSchema = z
  .object({
    hospitalId: z.string().uuid(),
    departmentId: z.string().uuid(),
    speciality: z.string().min(1).max(160),
    description: z.string().max(500).optional(),
    active: z.boolean().default(true)
  })
  .strict();

export const specializationUpdateSchema = specializationWriteSchema
  .partial()
  .omit({ hospitalId: true });

export type SpecializationSearchInput = z.infer<typeof specializationSearchSchema>;
export type SpecializationWriteInput = z.infer<typeof specializationWriteSchema>;
export type SpecializationUpdateInput = z.infer<typeof specializationUpdateSchema>;
