import { z } from "zod";
import {
  masterDataSearchSchema,
  masterDataStatusSchema
} from "../../shared/master-data/master-data.validators";

export const specializationIdParamsSchema = z.object({ id: z.string().uuid() }).strict();

const normalizeCode = (value: string): string => value.trim().toUpperCase();
const trimText = (value: string): string => value.trim();

export const specializationSearchSchema = z
  .object({
    hospitalId: z.string().uuid(),
    departmentId: z.string().uuid().optional(),
    search: z.string().trim().max(100).optional(),
    active: z.boolean().optional(),
    status: masterDataStatusSchema.optional(),
    page: z.coerce.number().int().min(0).default(0),
    size: z.coerce.number().int().min(1).max(100).default(20),
    sortBy: z.enum(["name", "speciality", "code", "createdAt"]).default("name"),
    sortDirection: z.enum(["asc", "desc"]).default("asc")
  })
  .strict();

export const specializationRestSearchSchema = masterDataSearchSchema
  .omit({ hospitalId: true, sortBy: true })
  .extend({
    departmentId: z.string().uuid().optional(),
    sortBy: z.enum(["name", "speciality", "code", "createdAt"]).default("name")
  })
  .strict();

export const specializationWriteSchema = z
  .object({
    hospitalId: z.string().uuid(),
    departmentId: z.string().uuid(),
    speciality: z.string().min(1).max(160).transform(trimText),
    description: z.string().trim().max(500).optional(),
    active: z.boolean().default(true)
  })
  .strict();

export const specializationRestWriteSchema = z
  .object({
    departmentId: z.string().uuid(),
    code: z.string().min(1).max(160).transform(normalizeCode),
    name: z.string().min(1).max(160).transform(trimText),
    description: z.string().trim().max(500).optional(),
    status: masterDataStatusSchema.default("ACTIVE")
  })
  .strict();

export const specializationUpdateSchema = specializationWriteSchema
  .partial()
  .omit({ hospitalId: true })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required for update"
  });
export const specializationRestUpdateSchema = specializationRestWriteSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required for update"
  });
export const specializationStatusSchema = z.object({ status: masterDataStatusSchema }).strict();

export type SpecializationSearchInput = z.infer<typeof specializationSearchSchema>;
export type SpecializationRestSearchInput = z.infer<typeof specializationRestSearchSchema>;
export type SpecializationWriteInput = z.infer<typeof specializationWriteSchema>;
export type SpecializationUpdateInput = z.infer<typeof specializationUpdateSchema>;
export type SpecializationRestWriteInput = z.infer<typeof specializationRestWriteSchema>;
export type SpecializationRestUpdateInput = z.infer<typeof specializationRestUpdateSchema>;
export type SpecializationStatusInput = z.infer<typeof specializationStatusSchema>;
