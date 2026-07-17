import { z } from "zod";

const passwordSchema = z.string().min(10).max(128);

export const userIdParamsSchema = z.object({ id: z.string().uuid() }).strict();

export const createUserSchema = z
  .object({
    username: z.string().min(3).max(80),
    email: z.string().email().max(255),
    phone: z.string().max(20).optional(),
    fullName: z.string().min(1).max(200),
    password: passwordSchema,
    hospitalId: z.string().uuid(),
    employeeId: z.string().max(80).optional(),
    roleIds: z.array(z.string().uuid()).min(1)
  })
  .strict();

export const updateUserSchema = z
  .object({
    email: z.string().email().max(255).optional(),
    phone: z.string().max(20).optional(),
    fullName: z.string().min(1).max(200).optional(),
    status: z.enum(["active", "inactive", "locked", "pending_verification"]).optional()
  })
  .strict();

export const assignHospitalRolesSchema = z
  .object({
    hospitalId: z.string().uuid(),
    employeeId: z.string().max(80).optional(),
    roleIds: z.array(z.string().uuid()).min(1)
  })
  .strict();

export const listUsersQuerySchema = z
  .object({
    hospitalId: z.string().uuid(),
    search: z.string().max(100).optional(),
    page: z.coerce.number().int().min(0).default(0),
    size: z.coerce.number().int().min(1).max(100).default(20)
  })
  .strict();

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type AssignHospitalRolesInput = z.infer<typeof assignHospitalRolesSchema>;
export type ListUsersInput = z.infer<typeof listUsersQuerySchema>;
