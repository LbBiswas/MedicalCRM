import type { Prisma, BillingServiceVersion } from "@prisma/client";
import type { ChargeSheetSearchFilters } from "./charge-sheets.types";

export type ChargeSheetWithDetails = Prisma.ChargeSheetGetPayload<{
  include: {
    patient: {
      select: {
        id: true;
        patientId: true;
        firstName: true;
        lastName: true;
        phone: true;
        dateOfBirth: true;
        genderCode: true;
        status: true;
      };
    };
    charges: true;
  };
}>;

export type ServiceVersionWithService = BillingServiceVersion & {
  readonly service: {
    readonly id: string;
    readonly serviceCode: string;
    readonly serviceName: string;
    readonly category: string;
    readonly status: string;
  };
  readonly tax: {
    readonly id: string;
    readonly taxCode: string;
    readonly taxName: string;
    readonly rate: Prisma.Decimal;
  } | null;
  readonly discountRule: {
    readonly id: string;
    readonly ruleCode: string;
    readonly ruleName: string;
    readonly authorizationLevel: string;
    readonly status: string;
  } | null;
};

export interface ChargeSheetsRepository {
  create(data: Prisma.ChargeSheetCreateInput): Promise<ChargeSheetWithDetails>;
  findById(hospitalId: string, id: string): Promise<ChargeSheetWithDetails | null>;
  search(input: ChargeSheetSearchFilters): Promise<{
    readonly content: readonly ChargeSheetWithDetails[];
    readonly totalElements: number;
  }>;
  updateDraft(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.ChargeSheetUpdateInput
  ): Promise<ChargeSheetWithDetails>;
  updateStatus(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.ChargeSheetUpdateInput
  ): Promise<ChargeSheetWithDetails>;
  softDelete(
    hospitalId: string,
    id: string,
    expectedVersion: number,
    data: Prisma.ChargeSheetUpdateInput
  ): Promise<ChargeSheetWithDetails>;
  countInvoiceLines(hospitalId: string, chargeSheetId: string): Promise<number>;
  findServiceVersions(
    hospitalId: string,
    ids: readonly string[]
  ): Promise<readonly ServiceVersionWithService[]>;
  generateChargeSheetNumber(hospitalId: string): Promise<string>;
  generatePatientChargeNumber(hospitalId: string): Promise<string>;
}
