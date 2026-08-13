import type { PFA_SORT_DIRECTIONS, PFA_SORT_FIELDS, PFA_STATUS } from '../constants';

export type PfaStatus = (typeof PFA_STATUS)[keyof typeof PFA_STATUS];

export type PfaSortField = (typeof PFA_SORT_FIELDS)[keyof typeof PFA_SORT_FIELDS];

export type PfaSortDirection = (typeof PFA_SORT_DIRECTIONS)[keyof typeof PFA_SORT_DIRECTIONS];

export interface PatientFinancialAccountPatientDto {
  readonly id: string;
  readonly patientId: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly phone: string;
}

export interface PatientFinancialAccountDto {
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
}

export interface PatientFinancialAccountSearchParams {
  readonly search?: string;
  readonly patientId?: string;
  readonly status?: PfaStatus;
  readonly page: number;
  readonly size: number;
  readonly sortBy: PfaSortField;
  readonly sortDirection: PfaSortDirection;
}

export interface PaginatedPatientFinancialAccountsDto {
  readonly content: readonly PatientFinancialAccountDto[];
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

export interface BillingApiResponse<TData> {
  readonly success: boolean;
  readonly message: string;
  readonly data: TData;
}
