export type PendingChargeGroupBy =
  'department' | 'sourceModule' | 'financialStatus' | 'chargeType' | 'service' | 'patient' | 'pfa';

export type PendingChargeSortBy =
  'department' | 'amount' | 'date' | 'status' | 'service' | 'chargeNumber';

export interface PendingChargeQueryParams {
  readonly department?: string;
  readonly status?: string;
  readonly sourceModule?: string;
  readonly chargeNumber?: string;
  readonly patient?: string;
  readonly pfa?: string;
  readonly dateFrom?: string;
  readonly dateTo?: string;
  readonly groupBy?: PendingChargeGroupBy;
  readonly sortBy?: PendingChargeSortBy;
  readonly sortDirection?: 'asc' | 'desc';
  readonly page?: number;
  readonly pageSize?: number;
}

export interface PendingChargePatientDto {
  readonly patientNumber: string;
  readonly displayName: string;
  readonly phone: string;
}

export interface PendingChargePfaDto {
  readonly pfaNumber: string;
  readonly status: string;
}

export interface PendingChargeSnapshotDto {
  readonly serviceCode: string | null;
  readonly serviceName: string;
  readonly category: string | null;
  readonly serviceVersion: number | null;
  readonly pricingPolicyVersion: number | null;
  readonly unitPrice: number | null;
  readonly discount: unknown;
  readonly tax: unknown;
}

export interface PendingChargeSourceNavigationDto {
  readonly sourceModule: string;
  readonly sourceReference: string | null;
  readonly sourceBusinessIdentifier: string | null;
  readonly sourceLineNumber: number | null;
  readonly sourceServiceIdentifier: string | null;
  readonly sourceDisplayName: string | null;
  readonly targetRoute: string | null;
  readonly requiredPermission: string | null;
}

export interface PendingChargeDto {
  readonly businessIdentifier: string;
  readonly chargeNumber: string;
  readonly chargeSheetNumber?: string | null;
  readonly patient: PendingChargePatientDto;
  readonly pfa: PendingChargePfaDto | null;
  readonly department: string;
  readonly sourceModule: string;
  readonly sourceReference?: string | null;
  readonly sourceNavigation?: PendingChargeSourceNavigationDto | null;
  readonly chargeType: string;
  readonly serviceName: string;
  readonly serviceVersion: number | null;
  readonly pricingPolicyVersion: number | null;
  readonly quantity: number;
  readonly unitPriceSnapshot: number | null;
  readonly discountSnapshot: unknown;
  readonly taxSnapshot: unknown;
  readonly netAmount: number;
  readonly financialStatus: string;
  readonly createdDate: string;
  readonly snapshot: PendingChargeSnapshotDto;
}

export interface PendingChargeSummaryDto {
  readonly chargeCount: number;
  readonly departmentCount: number;
  readonly pendingAmount: number | null;
}

export interface PendingChargeGroupDto {
  readonly key: string;
  readonly label: string;
  readonly chargeCount: number;
  readonly pendingAmount: number | null;
  readonly charges: readonly PendingChargeDto[];
}

export interface PendingChargesMetadataDto {
  readonly generatedAt: string;
  readonly aggregationVersion: 'EF3A.v1';
  readonly pfaNumber: string;
}

export interface PendingChargesPaginationDto {
  readonly page: number;
  readonly pageSize: number;
  readonly totalRecords: number;
  readonly totalPages: number;
}

export interface PendingChargesResponseDto {
  readonly summary: PendingChargeSummaryDto;
  readonly departmentGroups: readonly PendingChargeGroupDto[];
  readonly charges: readonly PendingChargeDto[];
  readonly metadata: PendingChargesMetadataDto;
  readonly pagination: PendingChargesPaginationDto;
}
