import { BillingApprovalStatus, BillingCatalogStatus, type Prisma } from "@prisma/client";
import { BusinessRuleError, NotFoundError } from "../../shared/errors/app-error";
import { DepartmentsRepository } from "../departments/departments.repository";
import { PatientsRepository } from "../patients/patients.repository";
import { ChargeSheetsService } from "./charge-sheets.service";
import type { ChargeSheetResponseDto } from "./charge-sheets.dto";
import { PrismaChargeSheetsRepository } from "./charge-sheets.repository";
import type {
  ChargeSheetsRepository,
  ServiceVersionWithService
} from "./charge-sheets.repository.interface";
import {
  validateDepartmentChargeEvent,
  validateFinancialChargeIntakeContext
} from "./charge-intake.validators";
import type {
  DepartmentChargeEvent,
  FinancialChargeIntakeContext,
  FinancialChargeIntakeResult,
  FinancialChargeServiceSnapshot,
  ValidatedFinancialChargeItem
} from "./charge-intake.types";
import type { PatientFinancialAccountsRepository } from "./patient-financial-accounts.repository.interface";
import { PrismaPatientFinancialAccountsRepository } from "./patient-financial-accounts.repository";

interface ReferenceRepositories {
  readonly patients: Pick<PatientsRepository, "findById">;
  readonly departments: Pick<DepartmentsRepository, "findById">;
  readonly pfas: Pick<PatientFinancialAccountsRepository, "findActiveByPatientId">;
}

type ChargeRepositoryFactory = () => Pick<ChargeSheetsRepository, "findServiceVersions">;
type BillingCoreDelegate = Pick<ChargeSheetsService, "create">;

export class FinancialChargeIntakeService {
  public constructor(
    private readonly chargeRepositoryFactory: ChargeRepositoryFactory = () =>
      new PrismaChargeSheetsRepository(),
    private readonly references: ReferenceRepositories = {
      patients: new PatientsRepository(),
      departments: new DepartmentsRepository(),
      pfas: new PrismaPatientFinancialAccountsRepository()
    },
    private readonly billingCore: BillingCoreDelegate = new ChargeSheetsService()
  ) {}

  public async validateIntake(
    context: FinancialChargeIntakeContext,
    input: DepartmentChargeEvent
  ): Promise<FinancialChargeIntakeResult> {
    validateFinancialChargeIntakeContext(context);
    validateDepartmentChargeEvent(input);

    const patient = await this.references.patients.findById(context.hospitalId, input.patientId);
    if (!patient) throw new NotFoundError("Patient not found");

    const pfa = await this.references.pfas.findActiveByPatientId(
      context.hospitalId,
      input.patientId
    );
    if (!pfa) throw new BusinessRuleError("Active patient financial account is required");

    if (input.sourceDepartmentId) {
      const department = await this.references.departments.findById(
        context.hospitalId,
        input.sourceDepartmentId
      );
      if (!department) throw new NotFoundError("Department not found");
    }

    const versions = await this.chargeRepositoryFactory().findServiceVersions(
      context.hospitalId,
      input.items.map((item) => item.serviceVersionId)
    );
    if (versions.length !== input.items.length) {
      throw new NotFoundError("One or more billing service versions were not found");
    }

    const versionsById = new Map(versions.map((version) => [version.id, version]));
    const items = input.items.map((item): ValidatedFinancialChargeItem => {
      const serviceVersion = versionsById.get(item.serviceVersionId);
      if (!serviceVersion) throw new NotFoundError("Billing service version not found");
      this.ensurePricingSnapshotAvailable(serviceVersion);
      const unitPrice = Number(serviceVersion.price);
      return {
        serviceVersionId: serviceVersion.id,
        quantity: item.quantity,
        unitPrice,
        amount: roundMoney(unitPrice * item.quantity),
        sourceReference: item.sourceReference,
        serviceSnapshot: buildServiceSnapshot(serviceVersion)
      };
    });

    return {
      patientId: input.patientId,
      pfaId: pfa.id,
      sourceModule: input.sourceModule,
      sourceDepartmentId: input.sourceDepartmentId,
      sourceReference: input.sourceReference,
      items
    };
  }

  public async submitToBillingCore(
    context: FinancialChargeIntakeContext,
    input: DepartmentChargeEvent
  ): Promise<ChargeSheetResponseDto> {
    const validated = await this.validateIntake(context, input);
    return this.billingCore.create(context, {
      patientId: validated.patientId,
      sourceDepartmentId: validated.sourceDepartmentId,
      sourceModule: validated.sourceModule,
      sourceReference: validated.sourceReference,
      items: validated.items.map((item) => ({
        serviceVersionId: item.serviceVersionId,
        quantity: item.quantity,
        sourceReference: item.sourceReference
      }))
    });
  }

  private ensurePricingSnapshotAvailable(serviceVersion: ServiceVersionWithService): void {
    if (serviceVersion.approvalStatus !== BillingApprovalStatus.APPROVED) {
      throw new BusinessRuleError("Approved pricing snapshot is required");
    }
    if (serviceVersion.service.status !== BillingCatalogStatus.ACTIVE) {
      throw new BusinessRuleError("Active billing service is required");
    }
    if (!Number.isFinite(Number(serviceVersion.price)) || Number(serviceVersion.price) < 0) {
      throw new BusinessRuleError("Valid pricing snapshot is required");
    }
  }
}

function buildServiceSnapshot(
  serviceVersion: ServiceVersionWithService
): FinancialChargeServiceSnapshot {
  return {
    serviceId: serviceVersion.service.id,
    serviceVersionId: serviceVersion.id,
    serviceCode: serviceVersion.service.serviceCode,
    serviceName: serviceVersion.service.serviceName,
    category: serviceVersion.service.category,
    versionNumber: serviceVersion.versionNumber,
    unit: serviceVersion.unit,
    unitPrice: Number(serviceVersion.price),
    tax: serviceVersion.tax
      ? {
          id: serviceVersion.tax.id,
          taxCode: serviceVersion.tax.taxCode,
          taxName: serviceVersion.tax.taxName,
          rate: Number(serviceVersion.tax.rate)
        }
      : null,
    discountRule: serviceVersion.discountRule
      ? {
          id: serviceVersion.discountRule.id,
          ruleCode: serviceVersion.discountRule.ruleCode,
          ruleName: serviceVersion.discountRule.ruleName,
          authorizationLevel: serviceVersion.discountRule.authorizationLevel,
          status: serviceVersion.discountRule.status
        }
      : null
  };
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export type FinancialChargeIntakeSnapshotJson = Prisma.InputJsonObject;

export const financialChargeIntakeService = new FinancialChargeIntakeService();
