import { z } from "zod";
import {
  RADIOLOGY_LIMITS,
  RADIOLOGY_ORDER_STATUS,
  RADIOLOGY_PRIORITY,
  RADIOLOGY_SORT_DIRECTIONS,
  RADIOLOGY_TEST_CATEGORY
} from "./radiology.constants";

const categoryValues = Object.values(RADIOLOGY_TEST_CATEGORY) as [string, ...string[]];
const statusValues = Object.values(RADIOLOGY_ORDER_STATUS) as [string, ...string[]];
const priorityValues = Object.values(RADIOLOGY_PRIORITY) as [string, ...string[]];
const sortDirectionValues = Object.values(RADIOLOGY_SORT_DIRECTIONS) as [string, ...string[]];

export const radiologyTestCategorySchema = z.enum(categoryValues);
export const radiologyOrderStatusSchema = z.enum(statusValues);
export const radiologyPrioritySchema = z.enum(priorityValues);
export const radiologySortDirectionSchema = z.enum(sortDirectionValues);

export const radiologyEntityIdParamsSchema = z.object({ id: z.string().uuid() }).strict();
export const radiologyOrderIdentifierParamsSchema = z
  .object({
    id: z
      .string()
      .trim()
      .min(1)
      .max(60)
      .regex(/^[A-Za-z0-9-]+$/)
  })
  .strict();
export const patientRadiologyHistoryParamsSchema = z
  .object({
    patientId: z
      .string()
      .trim()
      .min(1)
      .max(60)
      .regex(/^[A-Za-z0-9-]+$/)
  })
  .strict();

const paginationSchema = {
  page: z.coerce.number().int().min(0).default(0),
  size: z.coerce
    .number()
    .int()
    .min(1)
    .max(RADIOLOGY_LIMITS.MAX_PAGE_SIZE)
    .default(RADIOLOGY_LIMITS.DEFAULT_PAGE_SIZE)
};

export const searchRadiologyTestsSchema = z
  .object({
    search: z.string().trim().min(1).max(100).optional(),
    categoryCode: radiologyTestCategorySchema.optional(),
    departmentId: z.string().uuid().optional(),
    active: z.coerce.boolean().optional(),
    sortBy: z.enum(["createdAt", "updatedAt", "name", "testCode"]).default("createdAt"),
    sortDirection: radiologySortDirectionSchema.default(RADIOLOGY_SORT_DIRECTIONS.DESC),
    ...paginationSchema
  })
  .strict();

export const createRadiologyTestSchema = z
  .object({
    testCode: z.string().trim().min(1).max(RADIOLOGY_LIMITS.TEST_CODE_MAX_LENGTH),
    name: z.string().trim().min(1).max(RADIOLOGY_LIMITS.TEST_NAME_MAX_LENGTH),
    categoryCode: radiologyTestCategorySchema,
    modality: z.string().trim().min(1).max(RADIOLOGY_LIMITS.MODALITY_MAX_LENGTH).optional(),
    bodyPart: z.string().trim().min(1).max(RADIOLOGY_LIMITS.BODY_PART_MAX_LENGTH).optional(),
    description: z.string().max(RADIOLOGY_LIMITS.DESCRIPTION_MAX_LENGTH).optional(),
    price: z.coerce.number().nonnegative(),
    durationMinutes: z.coerce.number().int().positive().optional(),
    preparation: z.string().max(RADIOLOGY_LIMITS.PREPARATION_MAX_LENGTH).optional(),
    departmentId: z.string().uuid().optional(),
    active: z.boolean().optional()
  })
  .strict();

export const updateRadiologyTestSchema = createRadiologyTestSchema
  .partial()
  .extend({
    modality: z
      .string()
      .trim()
      .min(1)
      .max(RADIOLOGY_LIMITS.MODALITY_MAX_LENGTH)
      .nullable()
      .optional(),
    bodyPart: z
      .string()
      .trim()
      .min(1)
      .max(RADIOLOGY_LIMITS.BODY_PART_MAX_LENGTH)
      .nullable()
      .optional(),
    description: z.string().max(RADIOLOGY_LIMITS.DESCRIPTION_MAX_LENGTH).nullable().optional(),
    durationMinutes: z.coerce.number().int().positive().nullable().optional(),
    preparation: z.string().max(RADIOLOGY_LIMITS.PREPARATION_MAX_LENGTH).nullable().optional(),
    departmentId: z.string().uuid().nullable().optional(),
    expectedVersion: z.number().int().min(1)
  })
  .strict();

const orderItemInputSchema = z
  .object({
    radiologyServiceId: z.string().uuid(),
    lineNumber: z.number().int().positive()
  })
  .strict();

export const createRadiologyOrderSchema = z
  .object({
    patientId: z.string().uuid(),
    doctorId: z.string().uuid().optional(),
    departmentId: z.string().uuid().optional(),
    appointmentId: z.string().uuid().optional(),
    encounterId: z.string().uuid().optional(),
    pfaId: z.string().uuid().optional(),
    sourceType: z.string().max(RADIOLOGY_LIMITS.SOURCE_TYPE_MAX_LENGTH).optional(),
    sourceReference: z.string().max(RADIOLOGY_LIMITS.SOURCE_REFERENCE_MAX_LENGTH).optional(),
    priority: radiologyPrioritySchema.default(RADIOLOGY_PRIORITY.ROUTINE),
    scheduledAt: z.string().datetime().optional(),
    notes: z.string().max(RADIOLOGY_LIMITS.NOTES_MAX_LENGTH).optional(),
    items: z
      .array(orderItemInputSchema)
      .min(RADIOLOGY_LIMITS.MIN_ORDER_ITEMS)
      .max(RADIOLOGY_LIMITS.MAX_ORDER_ITEMS)
      .superRefine((items, context) => {
        const lineNumbers = new Set<number>();
        const serviceIds = new Set<string>();
        items.forEach((item, index) => {
          if (lineNumbers.has(item.lineNumber)) {
            context.addIssue({
              code: z.ZodIssueCode.custom,
              message: "lineNumber must be unique within a radiology order",
              path: [index, "lineNumber"]
            });
          }
          if (serviceIds.has(item.radiologyServiceId)) {
            context.addIssue({
              code: z.ZodIssueCode.custom,
              message: "radiologyServiceId must be unique within a radiology order",
              path: [index, "radiologyServiceId"]
            });
          }
          lineNumbers.add(item.lineNumber);
          serviceIds.add(item.radiologyServiceId);
        });
      })
  })
  .strict();

export const searchRadiologyOrdersSchema = z
  .object({
    search: z.string().trim().min(1).max(100).optional(),
    patientId: z.string().uuid().optional(),
    doctorId: z.string().uuid().optional(),
    departmentId: z.string().uuid().optional(),
    status: radiologyOrderStatusSchema.optional(),
    priority: radiologyPrioritySchema.optional(),
    dateFrom: z.coerce.date().optional(),
    dateTo: z.coerce.date().optional(),
    sortBy: z.enum(["createdAt", "updatedAt", "orderDate", "scheduledAt"]).default("orderDate"),
    sortDirection: radiologySortDirectionSchema.default(RADIOLOGY_SORT_DIRECTIONS.DESC),
    ...paginationSchema
  })
  .strict();

export const updateRadiologyOrderStatusSchema = z
  .object({
    status: radiologyOrderStatusSchema,
    expectedVersion: z.number().int().min(1),
    reason: z.string().trim().min(1).max(RADIOLOGY_LIMITS.REASON_MAX_LENGTH).optional()
  })
  .strict();

export const cancelRadiologyOrderSchema = z
  .object({
    cancellationReason: z.string().trim().min(1).max(RADIOLOGY_LIMITS.REASON_MAX_LENGTH),
    expectedVersion: z.number().int().min(1)
  })
  .strict();

export const enterRadiologyResultSchema = z
  .object({
    resultText: z.string().max(RADIOLOGY_LIMITS.RESULT_TEXT_MAX_LENGTH).optional(),
    resultJson: z.record(z.string(), z.unknown()).optional(),
    findings: z.string().max(RADIOLOGY_LIMITS.FINDINGS_MAX_LENGTH).optional(),
    impression: z.string().max(RADIOLOGY_LIMITS.IMPRESSION_MAX_LENGTH).optional(),
    recommendation: z.string().max(RADIOLOGY_LIMITS.RECOMMENDATION_MAX_LENGTH).optional()
  })
  .strict();

export const updateRadiologyResultSchema = enterRadiologyResultSchema
  .extend({
    expectedVersion: z.number().int().min(1)
  })
  .strict();

export const approveRadiologyResultSchema = z
  .object({
    approvalNotes: z.string().max(RADIOLOGY_LIMITS.APPROVAL_NOTES_MAX_LENGTH).optional(),
    expectedVersion: z.number().int().min(1)
  })
  .strict();

export const patientRadiologyHistoryQuerySchema = searchRadiologyOrdersSchema
  .omit({
    search: true,
    patientId: true,
    status: true,
    priority: true,
    sortBy: true,
    sortDirection: true,
    departmentId: true
  })
  .extend({
    categoryCode: radiologyTestCategorySchema.optional(),
    doctorId: z.string().uuid().optional(),
    sortBy: z.enum(["approvedAt", "publishedAt", "orderDate", "testName"]).default("approvedAt"),
    sortDirection: radiologySortDirectionSchema.default(RADIOLOGY_SORT_DIRECTIONS.DESC)
  })
  .strict();
