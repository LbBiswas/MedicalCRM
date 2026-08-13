import { z } from "zod";
import {
  MASTER_DATA_SORT_DIRECTIONS,
  MASTER_DATA_SORT_FIELDS,
  MASTER_DATA_STATUSES
} from "./master-data.types";

export const masterDataStatusSchema = z.enum(MASTER_DATA_STATUSES);
export const masterDataSortFieldSchema = z.enum(MASTER_DATA_SORT_FIELDS);
export const masterDataSortDirectionSchema = z.enum(MASTER_DATA_SORT_DIRECTIONS);

export const masterDataIdParamsSchema = z.object({ id: z.string().uuid() }).strict();

export const masterDataSearchSchema = z
  .object({
    hospitalId: z.string().uuid(),
    search: z.string().trim().min(1).max(100).optional(),
    status: masterDataStatusSchema.optional(),
    page: z.coerce.number().int().min(0).default(0),
    size: z.coerce.number().int().min(1).max(100).default(20),
    sortBy: masterDataSortFieldSchema.default("name"),
    sortDirection: masterDataSortDirectionSchema.default("asc")
  })
  .strict();

export const masterDataCreateSchema = z
  .object({
    code: z.string().trim().min(1).max(60),
    name: z.string().trim().min(1).max(160),
    description: z.string().trim().max(500).optional(),
    status: masterDataStatusSchema.default("ACTIVE")
  })
  .strict();

export const masterDataUpdateSchema = masterDataCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required for update"
  });

export type MasterDataIdParams = z.infer<typeof masterDataIdParamsSchema>;
export type MasterDataSearchRequest = z.infer<typeof masterDataSearchSchema>;
export type MasterDataCreateRequest = z.infer<typeof masterDataCreateSchema>;
export type MasterDataUpdateRequest = z.infer<typeof masterDataUpdateSchema>;
