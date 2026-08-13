import type { BillingSourceModule, ChargeSheetStatus } from "@prisma/client";

export type PendingChargeGroupBy =
  "department" | "sourceModule" | "financialStatus" | "chargeType" | "service" | "patient" | "pfa";

export type PendingChargeSortBy =
  "department" | "amount" | "date" | "status" | "service" | "chargeNumber";

export interface PendingChargeSearchInput {
  readonly hospitalId: string;
  readonly patientId?: string;
  readonly pfaId?: string;
  readonly departmentId?: string;
  readonly sourceModule?: BillingSourceModule;
  readonly chargeNumber?: string;
  readonly financialStatus?: string;
  readonly dateFrom?: Date;
  readonly dateTo?: Date;
  readonly sortBy?: PendingChargeSortBy;
  readonly sortDirection?: "asc" | "desc";
  readonly groupBy?: PendingChargeGroupBy;
  readonly page: number;
  readonly size: number;
}

export interface PendingChargePatientReadModel {
  readonly patientNumber: string;
  readonly displayName: string;
  readonly phone: string;
  readonly dateOfBirth: string | null;
  readonly genderCode: string | null;
  readonly status: string | null;
}

export interface PendingChargePfaReadModel {
  readonly pfaNumber: string;
  readonly status: string;
}

export interface PendingChargeSnapshotReadModel {
  readonly serviceCode: string | null;
  readonly serviceName: string;
  readonly category: string | null;
  readonly serviceVersion: number | null;
  readonly pricingPolicyVersion: number | null;
  readonly unitPrice: number | null;
  readonly discount: unknown;
  readonly tax: unknown;
}

export interface PendingChargeSourceNavigationReadModel {
  readonly sourceModule: BillingSourceModule;
  readonly sourceReference: string | null;
  readonly sourceBusinessIdentifier: string | null;
  readonly sourceLineNumber: number | null;
  readonly sourceServiceIdentifier: string | null;
  readonly sourceDisplayName: string | null;
  readonly targetRoute: string | null;
  readonly requiredPermission: string | null;
}

export interface PendingChargeReadModel {
  readonly businessIdentifier: string;
  readonly chargeNumber: string;
  readonly chargeSheetNumber: string;
  readonly patient: PendingChargePatientReadModel;
  readonly pfa: PendingChargePfaReadModel | null;
  readonly department: string;
  readonly sourceModule: BillingSourceModule;
  readonly sourceReference: string | null;
  readonly sourceNavigation: PendingChargeSourceNavigationReadModel | null;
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
  readonly snapshot: PendingChargeSnapshotReadModel;
}

export interface PendingChargeSummaryReadModel {
  readonly chargeCount: number;
  readonly departmentCount: number;
  readonly pendingAmount: number | null;
}

export interface PendingChargeGroupReadModel {
  readonly key: string;
  readonly label: string;
  readonly chargeCount: number;
  readonly pendingAmount: number | null;
  readonly charges: readonly PendingChargeReadModel[];
}

export interface PendingChargeAggregationReadModel {
  readonly content: readonly PendingChargeReadModel[];
  readonly groups: readonly PendingChargeGroupReadModel[];
  readonly summary: PendingChargeSummaryReadModel;
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}

export interface PendingChargeSheetReadRecord {
  readonly chargeSheetNumber: string;
  readonly sourceDepartmentId: string | null;
  readonly sourceModule: BillingSourceModule;
  readonly sourceReference: string | null;
  readonly status: ChargeSheetStatus;
  readonly patient: {
    readonly id: string;
    readonly patientId: string;
    readonly firstName: string;
    readonly lastName: string;
    readonly phone: string;
    readonly dateOfBirth: Date;
    readonly genderCode: string;
    readonly status: string;
  } | null;
  readonly charges: readonly PendingChargeRecord[];
}

export interface PendingChargeRecord {
  readonly chargeNumber: string;
  readonly sourceReference: string | null;
  readonly serviceSnapshot: unknown;
  readonly quantity: unknown;
  readonly amount: unknown;
  readonly status: string;
  readonly postingStatus: string;
  readonly invoiceCoverageStatus: string;
  readonly createdAt: Date;
}
