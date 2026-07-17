import { z } from "zod";

export const departmentIdParamsSchema = z.object({ id: z.string().uuid() }).strict();
export const departmentHospitalParamsSchema = z.object({ hospitalId: z.string().uuid() }).strict();

export const departmentSearchSchema = z
  .object({
    hospitalId: z.string().uuid(),
    search: z.string().max(100).optional(),
    active: z.boolean().optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20)
  })
  .strict();

export const departmentWriteSchema = z
  .object({
    hospitalId: z.string().uuid(),
    deptCode: z.string().min(1).max(40),
    name: z.string().min(1).max(120),
    description: z.string().max(500).optional(),
    location: z.string().max(200).optional(),
    phone: z.string().max(20).optional(),
    headDoctorId: z.string().uuid().optional(),
    active: z.boolean().default(true)
  })
  .strict();

export const departmentUpdateSchema = departmentWriteSchema.partial().omit({ hospitalId: true });

export type DepartmentSearchInput = z.infer<typeof departmentSearchSchema>;
export type DepartmentWriteInput = z.infer<typeof departmentWriteSchema>;
export type DepartmentUpdateInput = z.infer<typeof departmentUpdateSchema>;
