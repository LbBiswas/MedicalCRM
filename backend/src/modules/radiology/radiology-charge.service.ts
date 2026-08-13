import { BillingSourceModule, type Prisma } from "@prisma/client";
import { logger } from "../../config/logger";
import { BusinessRuleError } from "../../shared/errors/app-error";
import { RadiologyChargeAdapter } from "../billing/charge-intake.adapters";
import {
  financialChargeIntakeService,
  type FinancialChargeIntakeService
} from "../billing/charge-intake.service";
import { resolveEnterpriseBillingMapping } from "../billing/billing-configuration-mapping";
import { RADIOLOGY_ORDER_STATUS } from "./radiology.constants";
import { PrismaRadiologyRepository } from "./radiology.repository";
import type {
  RadiologyOrderItemWithOrder,
  RadiologyRepository
} from "./radiology.repository.interface";

export interface RadiologyChargeAutomationContext {
  readonly hospitalId: string;
  readonly actorUserId: string;
  readonly requestId?: string;
  readonly correlationId?: string;
}

export interface RadiologyChargeAutomationResult {
  readonly status: "created" | "existing" | "skipped";
  readonly sourceReference?: string;
  readonly chargeNumber?: string;
  readonly chargeSheetNumber?: string;
}

type RepositoryPort = Pick<
  RadiologyRepository,
  | "findPatientChargeBySourceReference"
  | "findRadiologyBillingConfiguration"
  | "findApprovedBillingServiceVersionAt"
>;

type ChargeIntakePort = Pick<FinancialChargeIntakeService, "submitToBillingCore">;

export class RadiologyChargeAutomationService {
  private readonly adapter = new RadiologyChargeAdapter();

  public constructor(
    private readonly repository: RepositoryPort = new PrismaRadiologyRepository(),
    private readonly chargeIntake: ChargeIntakePort = financialChargeIntakeService
  ) {}

  public async provisionForApprovedResultItem(
    context: RadiologyChargeAutomationContext,
    item: RadiologyOrderItemWithOrder,
    resultApprovedAt: Date | null | undefined
  ): Promise<RadiologyChargeAutomationResult> {
    if (item.status !== RADIOLOGY_ORDER_STATUS.RESULT_APPROVED) return { status: "skipped" };

    this.validateContext(context);
    this.validateItem(context.hospitalId, item, resultApprovedAt);

    const approvedAt = resultApprovedAt as Date;
    const sourceReference = radiologySourceReference(
      item.radiologyOrder.orderNumber,
      item.lineNumber
    );
    const serviceNumber = item.serviceNumberSnapshot;
    if (!serviceNumber)
      throw new BusinessRuleError("Radiology service business identifier is required");
    const existing = await this.repository.findPatientChargeBySourceReference(
      context.hospitalId,
      sourceReference
    );
    if (existing) {
      logger.info(
        {
          event: "RADIOLOGY_CHARGE_REUSED",
          hospitalId: context.hospitalId,
          patientId: item.radiologyOrder.patientId,
          radiologyOrderNumber: item.radiologyOrder.orderNumber,
          radiologyOrderItemId: item.id,
          radiologyServiceNumber: item.serviceNumberSnapshot,
          sourceReference,
          chargeNumber: existing.chargeNumber,
          resultApprovedAt: approvedAt.toISOString(),
          requestId: context.requestId,
          correlationId: context.correlationId
        },
        "Radiology charge already exists for approved result item"
      );
      return { status: "existing", sourceReference, chargeNumber: existing.chargeNumber };
    }

    const serviceVersionId = await this.resolveServiceVersionId(
      context.hospitalId,
      item,
      serviceNumber,
      approvedAt
    );
    const event = {
      patientId: item.radiologyOrder.patientId,
      sourceModule: BillingSourceModule.RADIOLOGY,
      sourceDepartmentId: item.radiologyOrder.departmentId ?? undefined,
      sourceReference,
      items: [{ serviceVersionId, quantity: 1, sourceReference }]
    };

    await this.adapter.validate(context, event);
    const normalized = await this.adapter.normalize(context, event);
    const chargeSheet = await this.chargeIntake.submitToBillingCore(context, normalized);

    logger.info(
      {
        event: "RADIOLOGY_CHARGE_CREATED",
        hospitalId: context.hospitalId,
        patientId: item.radiologyOrder.patientId,
        radiologyOrderNumber: item.radiologyOrder.orderNumber,
        radiologyOrderItemId: item.id,
        radiologyServiceNumber: item.serviceNumberSnapshot,
        billingServiceVersionId: serviceVersionId,
        sourceReference,
        chargeSheetNumber: chargeSheet.chargeSheetNumber,
        resultApprovedAt: approvedAt.toISOString(),
        requestId: context.requestId,
        correlationId: context.correlationId
      },
      "Radiology charge created for approved result item"
    );

    return {
      status: "created",
      sourceReference,
      chargeSheetNumber: chargeSheet.chargeSheetNumber
    };
  }

  private async resolveServiceVersionId(
    hospitalId: string,
    item: RadiologyOrderItemWithOrder,
    serviceNumber: string,
    asOf: Date
  ): Promise<string> {
    const configuration = await this.repository.findRadiologyBillingConfiguration(hospitalId, asOf);
    const configurationValue = readConfigurationValue(configuration);
    if (!configurationValue) {
      throw new BusinessRuleError("Active radiology service mapping configuration is required");
    }

    const mapping = this.resolveRadiologyMapping(configurationValue, {
      hospitalId,
      configurationKey: serviceNumber,
      asOf
    });
    const serviceVersion = await this.repository.findApprovedBillingServiceVersionAt(
      hospitalId,
      mapping.serviceVersionId,
      asOf
    );
    if (!serviceVersion) {
      throw new BusinessRuleError(
        "Mapped radiology service version is not active, approved, and effective"
      );
    }
    return mapping.serviceVersionId;
  }

  private resolveRadiologyMapping(
    configurationValue: unknown,
    input: { readonly hospitalId: string; readonly configurationKey: string; readonly asOf: Date }
  ): ReturnType<typeof resolveEnterpriseBillingMapping> {
    try {
      return resolveEnterpriseBillingMapping(configurationValue, input);
    } catch (error) {
      if (
        error instanceof BusinessRuleError &&
        error.message === "Consultation service version mapping is required"
      ) {
        throw new BusinessRuleError("Radiology billing service version mapping is required");
      }
      throw error;
    }
  }

  private validateContext(context: RadiologyChargeAutomationContext): void {
    if (!context.hospitalId) throw new BusinessRuleError("Hospital context is required");
    if (!context.actorUserId) throw new BusinessRuleError("Actor context is required");
  }

  private validateItem(
    hospitalId: string,
    item: RadiologyOrderItemWithOrder,
    resultApprovedAt: Date | null | undefined
  ): void {
    if (item.radiologyOrder.hospitalId !== hospitalId) {
      throw new BusinessRuleError("Radiology hospital scope mismatch");
    }
    if (item.radiologyOrder.deletedAt) {
      throw new BusinessRuleError("Deleted radiology orders cannot create radiology charges");
    }
    if (!item.radiologyOrder.patientId)
      throw new BusinessRuleError("Radiology order patient is required");
    if (!item.radiologyOrder.orderNumber)
      throw new BusinessRuleError("Radiology order business identifier is required");
    if (!item.serviceNumberSnapshot)
      throw new BusinessRuleError("Radiology service business identifier is required");
    if (!resultApprovedAt)
      throw new BusinessRuleError("Radiology result approval timestamp is required");
  }
}

export function radiologySourceReference(orderNumber: string, lineNumber: number): string {
  return `${orderNumber}:ITEM:${lineNumber.toString()}:RADIOLOGY`;
}

function readConfigurationValue(
  configuration: { readonly configurationValue: Prisma.JsonValue } | null
): unknown {
  const value = configuration?.configurationValue;
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  return value;
}

export const radiologyChargeAutomationService = new RadiologyChargeAutomationService();
