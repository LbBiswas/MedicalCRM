import { z } from "zod";

export const hospitalIdParamsSchema = z.object({ id: z.string().uuid() }).strict();
export const userHospitalsParamsSchema = z.object({ username: z.string().min(1).max(80) }).strict();

export const createHospitalSchema = z
  .object({
    hospitalCode: z.string().min(2).max(40),
    name: z.string().min(1).max(200),
    legalName: z.string().max(240).optional(),
    registrationNumber: z.string().max(100).optional(),
    gstNumber: z.string().max(30).optional(),
    phone: z.string().max(20).optional(),
    email: z.string().email().max(255).optional(),
    addressLine1: z.string().max(255).optional(),
    addressLine2: z.string().max(255).optional(),
    city: z.string().max(100).optional(),
    state: z.string().max(100).optional(),
    postalCode: z.string().max(20).optional(),
    country: z.string().max(80).optional(),
    timezone: z.string().max(80).optional()
  })
  .strict();

export const updateHospitalSchema = createHospitalSchema.partial().extend({
  status: z.enum(["active", "inactive"]).optional()
});

export const listHospitalsQuerySchema = z
  .object({
    search: z.string().max(100).optional(),
    page: z.coerce.number().int().min(0).default(0),
    size: z.coerce.number().int().min(1).max(100).default(20)
  })
  .strict();

export type CreateHospitalInput = z.infer<typeof createHospitalSchema>;
export type UpdateHospitalInput = z.infer<typeof updateHospitalSchema>;
export type ListHospitalsInput = z.infer<typeof listHospitalsQuerySchema>;
