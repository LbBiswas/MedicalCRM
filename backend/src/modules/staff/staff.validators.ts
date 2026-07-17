import { z } from "zod";

export const staffIdParamsSchema = z.object({ id: z.string().uuid() }).strict();
export const staffListQuerySchema = z
  .object({
    hospitalId: z.string().uuid(),
    search: z.string().max(100).optional(),
    page: z.coerce.number().int().min(0).default(0),
    size: z.coerce.number().int().min(1).max(100).default(20)
  })
  .strict();

export const staffWriteSchema = z
  .object({
    hospitalId: z.string().uuid(),
    userId: z.string().uuid(),
    departmentId: z.string().uuid().optional(),
    employeeId: z.string().min(1).max(80),
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
    phone: z.string().max(20).optional(),
    roleLabel: z.string().max(80).optional(),
    joinDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
    status: z.enum(["active", "inactive", "on_leave"]).default("active")
  })
  .strict();

export const staffUpdateSchema = staffWriteSchema
  .partial()
  .omit({ hospitalId: true, userId: true });
export type StaffListInput = z.infer<typeof staffListQuerySchema>;
export type StaffWriteInput = z.infer<typeof staffWriteSchema>;
export type StaffUpdateInput = z.infer<typeof staffUpdateSchema>;
