import type {
  LAB_ORDER_ITEM_STATUS,
  LAB_ORDER_STATUS,
  LAB_PRIORITY,
  LAB_TEST_CATEGORY,
  LABORATORY_SORT_DIRECTIONS,
  LABORATORY_SORT_FIELDS
} from "./laboratory.constants";

export type LabTestCategory = (typeof LAB_TEST_CATEGORY)[keyof typeof LAB_TEST_CATEGORY];
export type LabOrderStatus = (typeof LAB_ORDER_STATUS)[keyof typeof LAB_ORDER_STATUS];
export type LabOrderItemStatus = (typeof LAB_ORDER_ITEM_STATUS)[keyof typeof LAB_ORDER_ITEM_STATUS];
export type LabPriority = (typeof LAB_PRIORITY)[keyof typeof LAB_PRIORITY];
export type LaboratorySortField =
  (typeof LABORATORY_SORT_FIELDS)[keyof typeof LABORATORY_SORT_FIELDS];
export type LaboratorySortDirection =
  (typeof LABORATORY_SORT_DIRECTIONS)[keyof typeof LABORATORY_SORT_DIRECTIONS];

export interface LaboratoryServiceContext {
  readonly actorUserId: string;
  readonly hospitalId: string;
}

export interface PaginationInput {
  readonly page: number;
  readonly size: number;
}

export interface LabTestSearchFilters extends PaginationInput {
  readonly hospitalId: string;
  readonly search?: string;
  readonly categoryCode?: LabTestCategory;
  readonly departmentId?: string;
  readonly active?: boolean;
  readonly sortBy?: Extract<LaboratorySortField, "createdAt" | "updatedAt" | "name" | "testCode">;
  readonly sortDirection?: LaboratorySortDirection;
}

export interface LabOrderSearchFilters extends PaginationInput {
  readonly hospitalId: string;
  readonly search?: string;
  readonly patientId?: string;
  readonly doctorId?: string;
  readonly status?: LabOrderStatus;
  readonly priority?: LabPriority;
  readonly dateFrom?: Date;
  readonly dateTo?: Date;
  readonly sortBy?: Extract<LaboratorySortField, "createdAt" | "updatedAt" | "orderDate">;
  readonly sortDirection?: LaboratorySortDirection;
}

export interface PatientLabHistoryFilters extends PaginationInput {
  readonly hospitalId: string;
  readonly patientId: string;
  readonly dateFrom?: Date;
  readonly dateTo?: Date;
  readonly categoryCode?: LabTestCategory;
  readonly doctorId?: string;
  readonly abnormalFlag?: boolean;
  readonly sortBy?: Extract<
    LaboratorySortField,
    "verifiedAt" | "publishedAt" | "orderDate" | "testName"
  >;
  readonly sortDirection?: LaboratorySortDirection;
}
