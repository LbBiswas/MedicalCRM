import { z } from "zod";

export const doctorIdParamsSchema = z.object({ id: z.string().uuid() }).strict();
export const doctorStatsParamsSchema = z.object({ hospitalId: z.string().uuid() }).strict();

const degreeSchema = z.object({
  degreeName: z.string().min(1).max(120),
  institute: z.string().min(1).max(200),
  yearOfPassing: z.number().int().min(1900).max(2100),
  licenseCode: z.string().min(1).max(100)
});

const availabilitySchema = z
  .object({
    dayOfWeek: z.number().int().min(0).max(6),
    startTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    endTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    slotMinutes: z.number().int().min(5).max(240).default(15),
    active: z.boolean().default(true)
  })
  .refine((value) => value.endTime > value.startTime, "endTime must be after startTime");

const leaveSchema = z
  .object({
    leaveStart: z.string().datetime(),
    leaveEnd: z.string().datetime(),
    reason: z.string().max(500).optional(),
    status: z.enum(["approved", "cancelled"]).default("approved")
  })
  .refine(
    (value) => new Date(value.leaveEnd) > new Date(value.leaveStart),
    "leaveEnd must be after leaveStart"
  );

const passwordSchema = z
  .string()
  .min(10)
  .max(128)
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/[a-z]/, "Password must contain a lowercase letter")
  .regex(/[0-9]/, "Password must contain a number");

const doctorAccountCreateSchema = z
  .object({
    mode: z.literal("create"),
    username: z.string().min(3).max(80),
    email: z.string().email().max(255),
    phone: z.string().max(20).optional(),
    fullName: z.string().min(1).max(200),
    password: passwordSchema,
    employeeId: z.string().max(80).optional()
  })
  .strict();

const doctorAccountLinkSchema = z
  .object({
    mode: z.literal("link"),
    userId: z.string().uuid(),
    employeeId: z.string().max(80).optional()
  })
  .strict();

export const doctorSearchSchema = z
  .object({
    hospitalId: z.string().uuid(),
    departmentId: z.string().uuid().optional(),
    specializationId: z.string().uuid().optional(),
    search: z.string().max(100).optional(),
    active: z.boolean().optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(100).default(20)
  })
  .strict();

export const doctorWriteSchema = z
  .object({
    hospitalId: z.string().uuid(),
    userId: z.string().uuid().optional(),
    departmentId: z.string().uuid(),
    doctorCode: z.string().max(60).optional(),
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
    email: z.string().email().max(255),
    phone: z.string().min(1).max(20),
    experienceYears: z.number().int().min(0).default(0),
    consultationCharge: z.number().min(0).default(0),
    active: z.boolean().default(true),
    degrees: z.array(degreeSchema).min(1),
    specializationIds: z.array(z.string().uuid()).min(1),
    availability: z.array(availabilitySchema).default([]),
    leaves: z.array(leaveSchema).default([])
  })
  .strict();

export const doctorUpdateSchema = doctorWriteSchema.partial().omit({ hospitalId: true });

export const doctorProvisionWithAccountSchema = z
  .object({
    doctor: doctorWriteSchema.omit({ userId: true }),
    account: z.discriminatedUnion("mode", [doctorAccountCreateSchema, doctorAccountLinkSchema])
  })
  .strict();

export type DoctorSearchInput = z.infer<typeof doctorSearchSchema>;
export type DoctorWriteInput = z.infer<typeof doctorWriteSchema>;
export type DoctorUpdateInput = z.infer<typeof doctorUpdateSchema>;
export type DoctorProvisionWithAccountInput = z.infer<typeof doctorProvisionWithAccountSchema>;
