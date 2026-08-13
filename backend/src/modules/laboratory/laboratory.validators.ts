import { z } from "zod";
import {
  LAB_ORDER_ITEM_STATUS,
  LAB_ORDER_STATUS,
  LAB_PRIORITY,
  LAB_TEST_CATEGORY,
  LABORATORY_LIMITS,
  LABORATORY_SORT_DIRECTIONS
} from "./laboratory.constants";

const labTestCategoryValues = Object.values(LAB_TEST_CATEGORY) as [string, ...string[]];
const labOrderStatusValues = Object.values(LAB_ORDER_STATUS) as [string, ...string[]];
const labOrderItemStatusValues = Object.values(LAB_ORDER_ITEM_STATUS) as [string, ...string[]];
const labPriorityValues = Object.values(LAB_PRIORITY) as [string, ...string[]];
const sortDirectionValues = Object.values(LABORATORY_SORT_DIRECTIONS) as [string, ...string[]];

export const labTestCategorySchema = z.enum(labTestCategoryValues);
export const labOrderStatusSchema = z.enum(labOrderStatusValues);
export const labOrderItemStatusSchema = z.enum(labOrderItemStatusValues);
export const labPrioritySchema = z.enum(labPriorityValues);
export const sortDirectionSchema = z.enum(sortDirectionValues);

export const labEntityIdParamsSchema = z.object({ id: z.string().uuid() }).strict();
export const labOrderNumberParamsSchema = z
  .object({
    orderNumber: z
      .string()
      .trim()
      .min(1)
      .max(60)
      .regex(/^[A-Za-z0-9-]+$/)
  })
  .strict();
export const patientLabHistoryParamsSchema = z
  .object({
    patientId: z
      .string()
      .trim()
      .min(1)
      .max(60)
      .regex(/^[A-Za-z0-9-]+$/)
  })
  .strict();
export const labOrderItemResultParamsSchema = z.object({ id: z.string().uuid() }).strict();

const paginationSchema = {
  page: z.coerce.number().int().min(0).default(0),
  size: z.coerce
    .number()
    .int()
    .min(1)
    .max(LABORATORY_LIMITS.MAX_PAGE_SIZE)
    .default(LABORATORY_LIMITS.DEFAULT_PAGE_SIZE)
};

export const searchLabTestsSchema = z
  .object({
    search: z.string().trim().min(1).max(100).optional(),
    categoryCode: labTestCategorySchema.optional(),
    departmentId: z.string().uuid().optional(),
    active: z.coerce.boolean().optional(),
    sortBy: z.enum(["createdAt", "updatedAt", "name", "testCode"]).default("createdAt"),
    sortDirection: sortDirectionSchema.default(LABORATORY_SORT_DIRECTIONS.DESC),
    ...paginationSchema
  })
  .strict();

export const createLabTestSchema = z
  .object({
    testCode: z.string().trim().min(1).max(LABORATORY_LIMITS.TEST_CODE_MAX_LENGTH),
    name: z.string().trim().min(1).max(LABORATORY_LIMITS.TEST_NAME_MAX_LENGTH),
    categoryCode: labTestCategorySchema,
    description: z.string().max(LABORATORY_LIMITS.DESCRIPTION_MAX_LENGTH).optional(),
    price: z.coerce.number().nonnegative(),
    durationMinutes: z.coerce.number().int().positive().optional(),
    preparation: z.string().max(LABORATORY_LIMITS.PREPARATION_MAX_LENGTH).optional(),
    departmentId: z.string().uuid().optional(),
    active: z.boolean().optional()
  })
  .strict();

export const updateLabTestSchema = createLabTestSchema
  .partial()
  .extend({
    description: z.string().max(LABORATORY_LIMITS.DESCRIPTION_MAX_LENGTH).nullable().optional(),
    durationMinutes: z.coerce.number().int().positive().nullable().optional(),
    preparation: z.string().max(LABORATORY_LIMITS.PREPARATION_MAX_LENGTH).nullable().optional(),
    departmentId: z.string().uuid().nullable().optional(),
    expectedVersion: z.number().int().min(1)
  })
  .strict();

const labOrderItemInputSchema = z
  .object({
    labTestId: z.string().uuid(),
    lineNumber: z.number().int().positive()
  })
  .strict();

export const createLabOrderSchema = z
  .object({
    patientId: z.string().uuid(),
    doctorId: z.string().uuid().optional(),
    encounterId: z.string().uuid().optional(),
    sourceType: z.string().max(LABORATORY_LIMITS.SOURCE_TYPE_MAX_LENGTH).optional(),
    sourceReference: z.string().max(LABORATORY_LIMITS.SOURCE_REFERENCE_MAX_LENGTH).optional(),
    priority: labPrioritySchema.default(LAB_PRIORITY.ROUTINE),
    scheduledAt: z.string().datetime().optional(),
    notes: z.string().max(LABORATORY_LIMITS.NOTES_MAX_LENGTH).optional(),
    items: z
      .array(labOrderItemInputSchema)
      .min(LABORATORY_LIMITS.MIN_TEST_ITEMS)
      .max(LABORATORY_LIMITS.MAX_TEST_ITEMS)
      .superRefine((items, context) => {
        const lineNumbers = new Set<number>();
        const labTestIds = new Set<string>();

        items.forEach((item, index) => {
          if (lineNumbers.has(item.lineNumber)) {
            context.addIssue({
              code: z.ZodIssueCode.custom,
              message: "lineNumber must be unique within a lab order",
              path: [index, "lineNumber"]
            });
          }
          if (labTestIds.has(item.labTestId)) {
            context.addIssue({
              code: z.ZodIssueCode.custom,
              message: "labTestId must be unique within a lab order",
              path: [index, "labTestId"]
            });
          }
          lineNumbers.add(item.lineNumber);
          labTestIds.add(item.labTestId);
        });
      })
  })
  .strict();

export const searchLabOrdersSchema = z
  .object({
    search: z.string().trim().min(1).max(100).optional(),
    patientId: z.string().uuid().optional(),
    doctorId: z.string().uuid().optional(),
    status: labOrderStatusSchema.optional(),
    priority: labPrioritySchema.optional(),
    dateFrom: z.coerce.date().optional(),
    dateTo: z.coerce.date().optional(),
    sortBy: z.enum(["createdAt", "updatedAt", "orderDate"]).default("orderDate"),
    sortDirection: sortDirectionSchema.default(LABORATORY_SORT_DIRECTIONS.DESC),
    ...paginationSchema
  })
  .strict();

export const updateLabOrderStatusSchema = z
  .object({
    status: labOrderStatusSchema,
    expectedVersion: z.number().int().min(1)
  })
  .strict();

export const cancelLabOrderSchema = z
  .object({
    cancellationReason: z
      .string()
      .trim()
      .min(1)
      .max(LABORATORY_LIMITS.CANCELLATION_REASON_MAX_LENGTH),
    expectedVersion: z.number().int().min(1)
  })
  .strict();

export const updateLabOrderItemStatusSchema = z
  .object({
    status: labOrderItemStatusSchema,
    expectedVersion: z.number().int().min(1)
  })
  .strict();

export const enterLabResultSchema = z
  .object({
    resultText: z.string().max(LABORATORY_LIMITS.RESULT_TEXT_MAX_LENGTH).optional(),
    resultJson: z.record(z.string(), z.unknown()).optional(),
    abnormalFlag: z.boolean().optional(),
    referenceRange: z.string().max(LABORATORY_LIMITS.REFERENCE_RANGE_MAX_LENGTH).optional(),
    unit: z.string().max(LABORATORY_LIMITS.UNIT_MAX_LENGTH).optional(),
    interpretation: z.string().max(LABORATORY_LIMITS.INTERPRETATION_MAX_LENGTH).optional()
  })
  .strict();

export const updateLabResultSchema = enterLabResultSchema
  .extend({ expectedVersion: z.number().int().min(1) })
  .strict();

export const verifyLabResultSchema = z
  .object({
    verificationNotes: z.string().max(LABORATORY_LIMITS.VERIFICATION_NOTES_MAX_LENGTH).optional(),
    expectedVersion: z.number().int().min(1)
  })
  .strict();

export const patientLabHistoryQuerySchema = searchLabOrdersSchema
  .omit({
    search: true,
    patientId: true,
    status: true,
    priority: true,
    sortBy: true,
    sortDirection: true
  })
  .extend({
    categoryCode: labTestCategorySchema.optional(),
    doctorId: z.string().uuid().optional(),
    abnormalFlag: z.coerce.boolean().optional(),
    sortBy: z.enum(["verifiedAt", "publishedAt", "orderDate", "testName"]).default("verifiedAt"),
    sortDirection: sortDirectionSchema.default(LABORATORY_SORT_DIRECTIONS.DESC)
  })
  .strict()
  .superRefine((input, context) => {
    if (input.dateFrom && input.dateTo && input.dateFrom > input.dateTo) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "dateFrom must be before or equal to dateTo",
        path: ["dateFrom"]
      });
    }
  });

export type SearchLabTestsInput = z.infer<typeof searchLabTestsSchema>;
export type CreateLabTestInput = z.infer<typeof createLabTestSchema>;
export type UpdateLabTestInput = z.infer<typeof updateLabTestSchema>;
export type SearchLabOrdersInput = z.infer<typeof searchLabOrdersSchema>;
export type CreateLabOrderInput = z.infer<typeof createLabOrderSchema>;
export type UpdateLabOrderStatusInput = z.infer<typeof updateLabOrderStatusSchema>;
export type CancelLabOrderInput = z.infer<typeof cancelLabOrderSchema>;
export type UpdateLabOrderItemStatusInput = z.infer<typeof updateLabOrderItemStatusSchema>;
export type EnterLabResultInput = z.infer<typeof enterLabResultSchema>;
export type UpdateLabResultInput = z.infer<typeof updateLabResultSchema>;
export type VerifyLabResultInput = z.infer<typeof verifyLabResultSchema>;
export type PatientLabHistoryQueryInput = z.infer<typeof patientLabHistoryQuerySchema>;
