import type {
  CHARGE_SHEET_SORT_DIRECTIONS,
  CHARGE_SHEET_SORT_FIELDS,
  CHARGE_SHEET_SOURCE_MODULE,
  CHARGE_SHEET_STATUS,
} from '../constants';

export type ChargeSheetStatus = (typeof CHARGE_SHEET_STATUS)[keyof typeof CHARGE_SHEET_STATUS];
export type ChargeSheetSourceModule =
  (typeof CHARGE_SHEET_SOURCE_MODULE)[keyof typeof CHARGE_SHEET_SOURCE_MODULE];
export type ChargeSheetSortField =
  (typeof CHARGE_SHEET_SORT_FIELDS)[keyof typeof CHARGE_SHEET_SORT_FIELDS];
export type ChargeSheetSortDirection =
  (typeof CHARGE_SHEET_SORT_DIRECTIONS)[keyof typeof CHARGE_SHEET_SORT_DIRECTIONS];

export interface SearchChargeSheetsDto {
  readonly search?: string;
  readonly patientId?: string;
  readonly sourceModule?: ChargeSheetSourceModule;
  readonly status?: ChargeSheetStatus;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: ChargeSheetSortField;
  readonly sortDirection?: ChargeSheetSortDirection;
}

export interface CreateChargeSheetItemDto {
  readonly serviceVersionId: string;
  readonly quantity: number;
  readonly sourceReference?: string;
}

export interface CreateChargeSheetDto {
  readonly patientId: string;
  readonly sourceDepartmentId?: string;
  readonly sourceModule: ChargeSheetSourceModule;
  readonly sourceReference?: string;
  readonly items: readonly CreateChargeSheetItemDto[];
}

export interface UpdateChargeSheetDto {
  readonly sourceDepartmentId?: string | null;
  readonly sourceReference?: string | null;
  readonly expectedVersion: number;
  readonly items: readonly CreateChargeSheetItemDto[];
}

export interface ChargeSheetVersionDto {
  readonly expectedVersion: number;
}

export interface ChargeSheetPatientDto {
  readonly id: string;
  readonly patientId: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly phone: string;
}

export interface ChargeSheetItemDto {
  readonly id: string;
  readonly chargeNumber: string;
  readonly serviceVersionId: string | null;
  readonly serviceSnapshot: unknown;
  readonly quantity: number;
  readonly amount: number;
  readonly status: string;
  readonly postingStatus: string;
  readonly invoiceCoverageStatus: string;
  readonly sourceReference: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
}

export interface ChargeSheetResponseDto {
  readonly id: string;
  readonly chargeSheetNumber: string;
  readonly patientId: string;
  readonly sourceDepartmentId: string | null;
  readonly sourceModule: ChargeSheetSourceModule;
  readonly sourceReference: string | null;
  readonly status: ChargeSheetStatus;
  readonly totalAmount: number;
  readonly verifiedBy: string | null;
  readonly verifiedAt: string | null;
  readonly cancellationReason: string | null;
  readonly cancelledBy: string | null;
  readonly cancelledAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
  readonly patient: ChargeSheetPatientDto | null;
  readonly items: readonly ChargeSheetItemDto[];
}

export interface PaginatedChargeSheetsDto {
  readonly content: readonly ChargeSheetResponseDto[];
  readonly page: number;
  readonly pageNumber: number;
  readonly size: number;
  readonly pageSize: number;
  readonly totalElements: number;
  readonly totalPages: number;
  readonly first: boolean;
  readonly last: boolean;
  readonly hasNext: boolean;
  readonly hasPrevious: boolean;
}
