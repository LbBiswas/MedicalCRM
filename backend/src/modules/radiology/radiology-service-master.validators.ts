import { z } from "zod";
import {
  RADIOLOGY_LIMITS,
  RADIOLOGY_PRIORITY,
  RADIOLOGY_SORT_DIRECTIONS
} from "./radiology.constants";

const sortDirectionValues = Object.values(RADIOLOGY_SORT_DIRECTIONS) as [string, ...string[]];
const priorityValues = Object.values(RADIOLOGY_PRIORITY) as [string, ...string[]];
const id = z.string().uuid();
const serviceIdentifier = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .refine(
    (value) => id.safeParse(value).success || /^RSV[A-Za-z0-9-]+$/.test(value),
    "Use a valid radiology service identifier"
  );
const optionalText = z.string().trim().min(1).max(2000).optional();
const nullableText = z.string().trim().min(1).max(2000).nullable().optional();
const paginationSchema = {
  page: z.coerce.number().int().min(0).default(0),
  size: z.coerce
    .number()
    .int()
    .min(1)
    .max(RADIOLOGY_LIMITS.MAX_PAGE_SIZE)
    .default(RADIOLOGY_LIMITS.DEFAULT_PAGE_SIZE)
};

export const radiologyServiceMasterIdParamsSchema = z.object({ id }).strict();
export const radiologyServiceIdentifierParamsSchema = z.object({ id: serviceIdentifier }).strict();

export const createRadiologyServiceCategorySchema = z
  .object({
    businessCode: z
      .string()
      .trim()
      .min(2)
      .max(60)
      .regex(/^[A-Za-z0-9-]+$/)
      .transform((value) => value.toUpperCase()),
    name: z.string().trim().min(2).max(160),
    description: optionalText,
    active: z.boolean().optional()
  })
  .strict();

export const updateRadiologyServiceCategorySchema = createRadiologyServiceCategorySchema
  .partial()
  .extend({
    description: nullableText,
    expectedVersion: z.number().int().min(1)
  })
  .strict();

export const searchRadiologyServiceCategoriesSchema = z
  .object({
    search: z.string().trim().min(1).max(100).optional(),
    active: z.coerce.boolean().optional(),
    sortBy: z
      .enum(["createdAt", "updatedAt", "name", "businessCode", "categoryNumber"])
      .default("name"),
    sortDirection: z.enum(sortDirectionValues).default("asc"),
    ...paginationSchema
  })
  .strict();

const createRadiologyServiceBaseSchema = z
  .object({
    serviceName: z.string().trim().min(2).max(200),
    shortName: z.string().trim().min(1).max(80).optional(),
    categoryId: id,
    departmentId: id.optional(),
    clinicalDescription: optionalText,
    preparationInstructions: optionalText,
    estimatedDurationMinutes: z.number().int().min(1).max(1440).optional(),
    turnaroundTimeMinutes: z.number().int().min(1).max(43200).optional(),
    requiresContrast: z.boolean().optional(),
    requiresFasting: z.boolean().optional(),
    requiresConsent: z.boolean().optional(),
    genderRestriction: z.string().trim().min(1).max(40).optional(),
    minAgeYears: z.number().int().min(0).max(130).optional(),
    maxAgeYears: z.number().int().min(0).max(130).optional(),
    defaultPriority: z.enum(priorityValues).optional(),
    defaultNotes: optionalText,
    status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
    displayOrder: z.number().int().min(0).max(9999).optional(),
    active: z.boolean().optional()
  })
  .strict();

export const createRadiologyServiceSchema = createRadiologyServiceBaseSchema.refine(
  (input) =>
    input.minAgeYears === undefined ||
    input.maxAgeYears === undefined ||
    input.minAgeYears <= input.maxAgeYears,
  {
    path: ["maxAgeYears"],
    message: "Maximum age must be greater than or equal to minimum age"
  }
);

export const updateRadiologyServiceSchema = createRadiologyServiceBaseSchema
  .partial()
  .extend({
    departmentId: id.nullable().optional(),
    shortName: z.string().trim().min(1).max(80).nullable().optional(),
    clinicalDescription: nullableText,
    preparationInstructions: nullableText,
    genderRestriction: z.string().trim().min(1).max(40).nullable().optional(),
    defaultNotes: nullableText,
    expectedVersion: z.number().int().min(1)
  })
  .strict()
  .refine(
    (input) =>
      input.minAgeYears === undefined ||
      input.maxAgeYears === undefined ||
      input.minAgeYears <= input.maxAgeYears,
    {
      path: ["maxAgeYears"],
      message: "Maximum age must be greater than or equal to minimum age"
    }
  );

export const deactivateRadiologyServiceMasterSchema = z
  .object({
    expectedVersion: z.number().int().min(1)
  })
  .strict();

export const searchRadiologyServicesSchema = z
  .object({
    search: z.string().trim().min(1).max(100).optional(),
    categoryId: id.optional(),
    departmentId: id.optional(),
    status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
    active: z.coerce.boolean().optional(),
    requiresContrast: z.coerce.boolean().optional(),
    requiresFasting: z.coerce.boolean().optional(),
    requiresConsent: z.coerce.boolean().optional(),
    sortBy: z
      .enum(["createdAt", "updatedAt", "serviceName", "serviceNumber", "displayOrder"])
      .default("displayOrder"),
    sortDirection: z.enum(sortDirectionValues).default("asc"),
    ...paginationSchema
  })
  .strict();
