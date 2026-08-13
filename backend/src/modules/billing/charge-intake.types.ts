import type { BillingSourceModule } from "@prisma/client";

export interface FinancialChargeIntakeContext {
  readonly hospitalId: string;
  readonly actorUserId: string;
  readonly requestId?: string;
  readonly correlationId?: string;
}

export interface DepartmentChargeEventItem {
  readonly serviceVersionId: string;
  readonly quantity: number;
  readonly sourceReference?: string;
}

export interface DepartmentChargeEvent {
  readonly patientId: string;
  readonly sourceModule: BillingSourceModule;
  readonly sourceDepartmentId?: string;
  readonly sourceReference?: string;
  readonly items: readonly DepartmentChargeEventItem[];
}

export interface FinancialChargeServiceSnapshot {
  readonly serviceId: string;
  readonly serviceVersionId: string;
  readonly serviceCode: string;
  readonly serviceName: string;
  readonly category: string;
  readonly versionNumber: number;
  readonly unit: string;
  readonly unitPrice: number;
  readonly discountRule: {
    readonly id: string;
    readonly ruleCode: string;
    readonly ruleName: string;
    readonly authorizationLevel: string;
    readonly status: string;
  } | null;
  readonly tax: {
    readonly id: string;
    readonly taxCode: string;
    readonly taxName: string;
    readonly rate: number;
  } | null;
}

export interface ValidatedFinancialChargeItem {
  readonly serviceVersionId: string;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly amount: number;
  readonly sourceReference?: string;
  readonly serviceSnapshot: FinancialChargeServiceSnapshot;
}

export interface FinancialChargeIntakeResult {
  readonly patientId: string;
  readonly pfaId: string;
  readonly sourceModule: BillingSourceModule;
  readonly sourceDepartmentId?: string;
  readonly sourceReference?: string;
  readonly items: readonly ValidatedFinancialChargeItem[];
}
