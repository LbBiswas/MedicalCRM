import type { PfaStatus } from "@prisma/client";

export interface CreatePatientFinancialAccountDto {
  readonly patientId: string;
}

export interface SearchPatientFinancialAccountsDto {
  readonly search?: string;
  readonly patientId?: string;
  readonly status?: PfaStatus;
  readonly page: number;
  readonly size: number;
  readonly sortBy?:
    "createdAt" | "updatedAt" | "pfaNumber" | "currentBalance" | "outstandingAmount";
  readonly sortDirection?: "asc" | "desc";
}

export interface UpdatePatientFinancialAccountStatusDto {
  readonly status: PfaStatus;
  readonly expectedVersion: number;
}

export interface PatientFinancialAccountPatientDto {
  readonly id: string;
  readonly patientId: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly phone: string;
  readonly dateOfBirth: string | null;
  readonly genderCode: string | null;
  readonly status: string | null;
}

export interface PatientFinancialAccountVisitContextDto {
  readonly visitNumber: string | null;
  readonly visitType: string | null;
  readonly admissionNumber: string | null;
  readonly admissionDate: string | null;
  readonly doctorBusinessId: string | null;
  readonly doctorNameSnapshot: string | null;
  readonly departmentBusinessId: string | null;
  readonly departmentNameSnapshot: string | null;
  readonly roomNumber: string | null;
  readonly bedNumber: string | null;
  readonly emergency: boolean | null;
  readonly admissionStatus: string | null;
  readonly dischargeStatus: string | null;
}

export interface PatientFinancialAccountFinancialContextDto {
  readonly outstandingAmount: number;
  readonly advanceBalance: number;
  readonly paidAmount: number;
  readonly refundAmount: number;
  readonly allocationAmount: number;
  readonly adjustmentAmount: number | null;
  readonly settlementStatus: string | null;
  readonly lastPaymentDate: string | null;
  readonly lastPaymentReference: string | null;
  readonly financialHold: boolean;
  readonly collectionStatus: string;
}

export interface PatientFinancialAccountInsuranceContextDto {
  readonly insuranceProvider: string | null;
  readonly policyNumber: string | null;
  readonly insuranceStatus: string | null;
  readonly preAuthorizationStatus: string | null;
  readonly coverageType: string | null;
  readonly approvalStatus: string | null;
  readonly claimStatus: string | null;
}

export interface PatientFinancialAccountCorporateContextDto {
  readonly corporateName: string | null;
  readonly corporateCode: string | null;
  readonly corporateAgreement: string | null;
  readonly corporateApprovalStatus: string | null;
  readonly corporateBillingStatus: string | null;
}

export interface PatientFinancialAccountResponseDto {
  readonly id: string;
  readonly pfaNumber: string;
  readonly patientId: string;
  readonly status: PfaStatus;
  readonly currentBalance: number;
  readonly outstandingAmount: number;
  readonly advanceBalance: number;
  readonly openedAt: string;
  readonly closedAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
  readonly patient: PatientFinancialAccountPatientDto | null;
  readonly visitContext: PatientFinancialAccountVisitContextDto;
  readonly financialContext: PatientFinancialAccountFinancialContextDto;
  readonly insuranceContext: PatientFinancialAccountInsuranceContextDto;
  readonly corporateContext: PatientFinancialAccountCorporateContextDto;
}

export interface PaginatedPatientFinancialAccountsDto {
  readonly content: readonly PatientFinancialAccountResponseDto[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
}
