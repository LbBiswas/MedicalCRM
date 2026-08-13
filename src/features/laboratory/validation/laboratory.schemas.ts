import { z } from 'zod';
import {
  LAB_ORDER_ITEM_STATUS,
  LAB_ORDER_STATUS,
  LAB_PRIORITY,
  LAB_TEST_CATEGORY,
  LABORATORY_LIMITS,
  LABORATORY_SORT_DIRECTIONS,
} from '../constants';

const categoryValues = Object.values(LAB_TEST_CATEGORY) as [string, ...string[]];
const orderStatusValues = Object.values(LAB_ORDER_STATUS) as [string, ...string[]];
const itemStatusValues = Object.values(LAB_ORDER_ITEM_STATUS) as [string, ...string[]];
const priorityValues = Object.values(LAB_PRIORITY) as [string, ...string[]];
const sortDirectionValues = Object.values(LABORATORY_SORT_DIRECTIONS) as [string, ...string[]];

export const labTestCategorySchema = z.enum(categoryValues);
export const labOrderStatusSchema = z.enum(orderStatusValues);
export const labOrderItemStatusSchema = z.enum(itemStatusValues);
export const labPrioritySchema = z.enum(priorityValues);
export const laboratorySortDirectionSchema = z.enum(sortDirectionValues);

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(0).default(0),
  size: z.coerce
    .number()
    .int()
    .min(1)
    .max(LABORATORY_LIMITS.MAX_PAGE_SIZE)
    .default(LABORATORY_LIMITS.DEFAULT_PAGE_SIZE),
});

export const searchLabTestsSchema = paginationSchema
  .extend({
    search: z.string().trim().min(1).max(100).optional(),
    categoryCode: labTestCategorySchema.optional(),
    departmentId: z.string().uuid().optional(),
    active: z.coerce.boolean().optional(),
    sortBy: z.enum(['createdAt', 'updatedAt', 'name', 'testCode']).default('createdAt'),
    sortDirection: laboratorySortDirectionSchema.default(LABORATORY_SORT_DIRECTIONS.DESC),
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
    active: z.boolean().optional(),
  })
  .strict();

export const updateLabTestSchema = createLabTestSchema
  .partial()
  .extend({
    description: z.string().max(LABORATORY_LIMITS.DESCRIPTION_MAX_LENGTH).nullable().optional(),
    durationMinutes: z.coerce.number().int().positive().nullable().optional(),
    preparation: z.string().max(LABORATORY_LIMITS.PREPARATION_MAX_LENGTH).nullable().optional(),
    departmentId: z.string().uuid().nullable().optional(),
    expectedVersion: z.number().int().min(1),
  })
  .strict();

const labOrderItemInputSchema = z
  .object({
    labTestId: z.string().uuid(),
    lineNumber: z.number().int().positive(),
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
      .max(LABORATORY_LIMITS.MAX_TEST_ITEMS),
  })
  .strict();

export const searchLabOrdersSchema = paginationSchema
  .extend({
    search: z.string().trim().min(1).max(100).optional(),
    patientId: z.string().uuid().optional(),
    doctorId: z.string().uuid().optional(),
    status: labOrderStatusSchema.optional(),
    priority: labPrioritySchema.optional(),
    dateFrom: z.coerce.date().optional(),
    dateTo: z.coerce.date().optional(),
    sortBy: z.enum(['createdAt', 'updatedAt', 'orderDate']).default('orderDate'),
    sortDirection: laboratorySortDirectionSchema.default(LABORATORY_SORT_DIRECTIONS.DESC),
  })
  .strict();

export const updateLabOrderStatusSchema = z
  .object({
    status: labOrderStatusSchema,
    expectedVersion: z.number().int().min(1),
  })
  .strict();

export const cancelLabOrderSchema = z
  .object({
    cancellationReason: z
      .string()
      .trim()
      .min(1)
      .max(LABORATORY_LIMITS.CANCELLATION_REASON_MAX_LENGTH),
    expectedVersion: z.number().int().min(1),
  })
  .strict();

export const updateLabOrderItemStatusSchema = z
  .object({
    status: labOrderItemStatusSchema,
    expectedVersion: z.number().int().min(1),
  })
  .strict();

export const enterLabResultSchema = z
  .object({
    resultText: z.string().max(LABORATORY_LIMITS.RESULT_TEXT_MAX_LENGTH).optional(),
    resultJson: z.record(z.string(), z.unknown()).optional(),
    abnormalFlag: z.boolean().optional(),
    referenceRange: z.string().max(LABORATORY_LIMITS.REFERENCE_RANGE_MAX_LENGTH).optional(),
    unit: z.string().max(LABORATORY_LIMITS.UNIT_MAX_LENGTH).optional(),
    interpretation: z.string().max(LABORATORY_LIMITS.INTERPRETATION_MAX_LENGTH).optional(),
  })
  .strict();

export const updateLabResultSchema = enterLabResultSchema
  .extend({
    expectedVersion: z.number().int().min(1),
  })
  .strict();

export const verifyLabResultSchema = z
  .object({
    verificationNotes: z.string().max(LABORATORY_LIMITS.VERIFICATION_NOTES_MAX_LENGTH).optional(),
    expectedVersion: z.number().int().min(1),
  })
  .strict();

export const patientLabHistoryQuerySchema = paginationSchema
  .extend({
    dateFrom: z.coerce.date().optional(),
    dateTo: z.coerce.date().optional(),
    categoryCode: labTestCategorySchema.optional(),
    doctorId: z.string().uuid().optional(),
    abnormalFlag: z.coerce.boolean().optional(),
    sortBy: z.enum(['verifiedAt', 'publishedAt', 'orderDate', 'testName']).default('verifiedAt'),
    sortDirection: laboratorySortDirectionSchema.default(LABORATORY_SORT_DIRECTIONS.DESC),
  })
  .strict();
