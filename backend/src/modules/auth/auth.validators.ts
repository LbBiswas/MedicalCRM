import { z } from "zod";

const passwordSchema = z
  .string()
  .min(10)
  .max(128)
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/[a-z]/, "Password must contain a lowercase letter")
  .regex(/[0-9]/, "Password must contain a number");

export const loginSchema = z
  .object({
    username: z.string().min(1).max(255),
    password: z.string().min(1).max(128),
    hospitalId: z.string().uuid().optional(),
    hospitalCode: z.string().max(40).optional(),
    deviceLabel: z.string().max(200).optional()
  })
  .strict();

export const refreshSchema = z
  .object({
    refreshToken: z.string().min(32)
  })
  .strict();

export const logoutSchema = z
  .object({
    refreshToken: z.string().min(32).optional()
  })
  .strict();

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: passwordSchema
  })
  .strict();

export const forgotPasswordSchema = z
  .object({
    usernameOrEmail: z.string().min(1).max(255)
  })
  .strict();

export const resetPasswordSchema = z
  .object({
    userId: z.string().uuid(),
    newPassword: passwordSchema
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
