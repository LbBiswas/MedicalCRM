import type {
  RADIOLOGY_ORDER_STATUS,
  RADIOLOGY_PRIORITY,
  RADIOLOGY_TEST_CATEGORY
} from "./radiology.constants";

export type RadiologyTestCategory =
  (typeof RADIOLOGY_TEST_CATEGORY)[keyof typeof RADIOLOGY_TEST_CATEGORY];
export type RadiologyOrderStatus =
  (typeof RADIOLOGY_ORDER_STATUS)[keyof typeof RADIOLOGY_ORDER_STATUS];
export type RadiologyPriority = (typeof RADIOLOGY_PRIORITY)[keyof typeof RADIOLOGY_PRIORITY];

export interface RadiologyServiceContext {
  readonly actorUserId: string;
  readonly hospitalId: string;
  readonly requestId?: string;
  readonly correlationId?: string;
}

export interface RadiologyTestSearchFilters {
  readonly hospitalId: string;
  readonly search?: string;
  readonly categoryCode?: RadiologyTestCategory;
  readonly departmentId?: string;
  readonly active?: boolean;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "name" | "testCode";
  readonly sortDirection?: "asc" | "desc";
}

export interface RadiologyOrderSearchFilters {
  readonly hospitalId: string;
  readonly search?: string;
  readonly patientId?: string;
  readonly doctorId?: string;
  readonly departmentId?: string;
  readonly status?: RadiologyOrderStatus;
  readonly priority?: RadiologyPriority;
  readonly dateFrom?: Date;
  readonly dateTo?: Date;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "orderDate" | "scheduledAt";
  readonly sortDirection?: "asc" | "desc";
}

export interface PatientRadiologyHistoryFilters {
  readonly hospitalId: string;
  readonly patientId: string;
  readonly doctorId?: string;
  readonly categoryCode?: RadiologyTestCategory;
  readonly dateFrom?: Date;
  readonly dateTo?: Date;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "approvedAt" | "publishedAt" | "orderDate" | "testName";
  readonly sortDirection?: "asc" | "desc";
}
