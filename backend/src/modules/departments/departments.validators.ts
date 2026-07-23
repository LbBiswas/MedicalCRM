import { z } from "zod";
import {
  masterDataSearchSchema,
  masterDataStatusSchema
} from "../../shared/master-data/master-data.validators";

export const departmentIdParamsSchema = z.object({ id: z.string().uuid() }).strict();
export const departmentHospitalParamsSchema = z.object({ hospitalId: z.string().uuid() }).strict();

const normalizeDepartmentCode = (value: string): string => value.trim().toUpperCase();
const trimText = (value: string): string => value.trim();

export const departmentSearchSchema = z
  .object({
    hospitalId: z.string().uuid(),
    search: z.string().trim().max(100).optional(),
    active: z.boolean().optional(),
    status: masterDataStatusSchema.optional(),
    page: z.coerce.number().int().min(0).default(0),
    size: z.coerce.number().int().min(1).max(100).default(20),
    sortBy: z.enum(["name", "deptCode", "code", "createdAt"]).default("name"),
    sortDirection: z.enum(["asc", "desc"]).default("asc")
  })
  .strict();
export const departmentRestSearchSchema = masterDataSearchSchema
  .omit({ hospitalId: true, sortBy: true })
  .extend({
    sortBy: z.enum(["name", "deptCode", "code", "createdAt"]).default("name")
  })
  .strict();

export const departmentWriteSchema = z
  .object({
    hospitalId: z.string().uuid(),
    deptCode: z.string().min(1).max(40).transform(normalizeDepartmentCode),
    name: z.string().min(1).max(120).transform(trimText),
    description: z.string().trim().max(500).optional(),
    location: z.string().trim().max(200).optional(),
    phone: z.string().trim().max(20).optional(),
    headDoctorId: z.string().uuid().optional(),
    active: z.boolean().default(true)
  })
  .strict();

export const departmentRestWriteSchema = z
  .object({
    code: z.string().min(1).max(40).transform(normalizeDepartmentCode),
    name: z.string().min(1).max(120).transform(trimText),
    description: z.string().trim().max(500).optional(),
    status: masterDataStatusSchema.default("ACTIVE")
  })
  .strict();

export const departmentUpdateSchema = departmentWriteSchema
  .partial()
  .omit({ hospitalId: true })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required for update"
  });
export const departmentRestUpdateSchema = departmentRestWriteSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required for update"
  });
export const departmentStatusSchema = z.object({ status: masterDataStatusSchema }).strict();

export type DepartmentSearchInput = z.infer<typeof departmentSearchSchema>;
export type DepartmentRestSearchInput = z.infer<typeof departmentRestSearchSchema>;
export type DepartmentWriteInput = z.infer<typeof departmentWriteSchema>;
export type DepartmentUpdateInput = z.infer<typeof departmentUpdateSchema>;
export type DepartmentRestWriteInput = z.infer<typeof departmentRestWriteSchema>;
export type DepartmentRestUpdateInput = z.infer<typeof departmentRestUpdateSchema>;
export type DepartmentStatusInput = z.infer<typeof departmentStatusSchema>;
