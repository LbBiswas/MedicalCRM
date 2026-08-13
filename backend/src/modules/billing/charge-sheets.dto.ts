import type { BillingSourceModule, ChargeSheetStatus, PatientChargeStatus } from "@prisma/client";

export interface CreateChargeSheetItemDto {
  readonly serviceVersionId: string;
  readonly quantity: number;
  readonly sourceReference?: string;
}

export interface CreateChargeSheetDto {
  readonly patientId: string;
  readonly sourceDepartmentId?: string;
  readonly sourceModule: BillingSourceModule;
  readonly sourceReference?: string;
  readonly items: readonly CreateChargeSheetItemDto[];
}

export interface UpdateChargeSheetDto {
  readonly sourceDepartmentId?: string | null;
  readonly sourceReference?: string | null;
  readonly expectedVersion: number;
  readonly items: readonly CreateChargeSheetItemDto[];
}

export interface SearchChargeSheetsDto {
  readonly search?: string;
  readonly patientId?: string;
  readonly sourceModule?: BillingSourceModule;
  readonly status?: ChargeSheetStatus;
  readonly page: number;
  readonly size: number;
  readonly sortBy?: "createdAt" | "updatedAt" | "chargeSheetNumber";
  readonly sortDirection?: "asc" | "desc";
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

export interface ChargeSheetItemResponseDto {
  readonly id: string;
  readonly chargeNumber: string;
  readonly serviceVersionId: string | null;
  readonly serviceSnapshot: unknown;
  readonly quantity: number;
  readonly amount: number;
  readonly status: PatientChargeStatus;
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
  readonly sourceModule: BillingSourceModule;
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
  readonly items: readonly ChargeSheetItemResponseDto[];
}

export interface PaginatedChargeSheetsDto {
  readonly content: readonly ChargeSheetResponseDto[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}
