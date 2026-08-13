import type { PatientFinancialAccount, Prisma } from "@prisma/client";
import type { PatientFinancialAccountSearchFilters } from "./patient-financial-accounts.types";

export type PatientFinancialAccountWithPatient = PatientFinancialAccount & {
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
  readonly payments?: readonly {
    readonly paymentNumber: string;
    readonly status: string;
    readonly amount: unknown;
    readonly availableAllocationAmount: unknown;
    readonly settlementStatus: string | null;
    readonly paymentDate: Date;
    readonly allocations: readonly {
      readonly amount: unknown;
      readonly status: string;
    }[];
    readonly refunds: readonly {
      readonly amount: unknown;
      readonly status: string;
    }[];
  }[];
};

export interface PatientFinancialAccountsRepository {
  create(
    data: Prisma.PatientFinancialAccountCreateInput
  ): Promise<PatientFinancialAccountWithPatient>;
  findById(hospitalId: string, id: string): Promise<PatientFinancialAccountWithPatient | null>;
  findByPatientId(
    hospitalId: string,
    patientId: string
  ): Promise<PatientFinancialAccountWithPatient | null>;
  findActiveByPatientId(
    hospitalId: string,
    patientId: string
  ): Promise<PatientFinancialAccountWithPatient | null>;
  findDuplicateActiveByPatientId(
    hospitalId: string,
    patientId: string
  ): Promise<PatientFinancialAccountWithPatient | null>;
  findReusableActiveByPatientId(
    hospitalId: string,
    patientId: string
  ): Promise<PatientFinancialAccountWithPatient | null>;
  findByHospitalId(hospitalId: string): Promise<readonly PatientFinancialAccountWithPatient[]>;
  search(input: PatientFinancialAccountSearchFilters): Promise<{
    readonly content: readonly PatientFinancialAccountWithPatient[];
    readonly totalElements: number;
  }>;
  updateStatus(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.PatientFinancialAccountUpdateInput
  ): Promise<PatientFinancialAccountWithPatient>;
  softDelete(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.PatientFinancialAccountUpdateInput
  ): Promise<PatientFinancialAccountWithPatient>;
  countFinancialActivity(hospitalId: string, id: string): Promise<number>;
  generatePfaNumber(hospitalId: string): Promise<string>;
}
