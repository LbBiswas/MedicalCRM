import { BillingSourceModule } from "@prisma/client";
import { logger } from "../../config/logger";
import { BusinessRuleError } from "../../shared/errors/app-error";
import { AuditRepository } from "../audit/audit.repository";
import {
  financialChargeIntakeService,
  type FinancialChargeIntakeService
} from "../billing/charge-intake.service";
import { LaboratoryChargeAdapter } from "../billing/charge-intake.adapters";
import { resolveEnterpriseBillingMapping } from "../billing/billing-configuration-mapping";
import { LAB_ORDER_ITEM_STATUS } from "./laboratory.constants";
import { PrismaLaboratoryRepository } from "./laboratory.repository";
import type {
  LaboratoryRepository,
  LabOrderItemWithOrder
} from "./laboratory.repository.interface";

const LABORATORY_CONFIGURATION_CODES = [
  "LABORATORY_SERVICE_MAPPING",
  "LAB_TEST_SERVICE_MAPPING"
] as const;

export interface LaboratoryChargeAutomationContext {
  readonly hospitalId: string;
  readonly actorUserId: string;
  readonly requestId?: string;
  readonly correlationId?: string;
}

export interface LaboratoryChargeAutomationResult {
  readonly status: "created" | "existing" | "skipped";
  readonly sourceReference?: string;
  readonly chargeNumber?: string;
  readonly chargeSheetNumber?: string;
}

type RepositoryPort = Pick<
  LaboratoryRepository,
  | "findPatientChargeBySourceReference"
  | "findActiveBillingConfigurations"
  | "findApprovedBillingServiceVersion"
>;

type ChargeIntakePort = Pick<FinancialChargeIntakeService, "submitToBillingCore">;

export class LaboratoryChargeAutomationService {
  private readonly adapter = new LaboratoryChargeAdapter();

  public constructor(
    private readonly repository: RepositoryPort = new PrismaLaboratoryRepository(),
    private readonly chargeIntake: ChargeIntakePort = financialChargeIntakeService,
    private readonly auditRepository: Pick<AuditRepository, "create"> = new AuditRepository()
  ) {}

  public async provisionForSampleReceivedItem(
    context: LaboratoryChargeAutomationContext,
    item: LabOrderItemWithOrder
  ): Promise<LaboratoryChargeAutomationResult> {
    if (item.status !== LAB_ORDER_ITEM_STATUS.SAMPLE_RECEIVED) return { status: "skipped" };

    this.validateContext(context);
    this.validateItem(context.hospitalId, item);

    const sourceReference = laboratorySourceReference(item.labOrder.orderNumber, item.lineNumber);
    const existing = await this.repository.findPatientChargeBySourceReference(
      context.hospitalId,
      sourceReference
    );
    if (existing) {
      logger.info(
        {
          event: "LABORATORY_CHARGE_REUSED",
          hospitalId: context.hospitalId,
          labOrderNumber: item.labOrder.orderNumber,
          labOrderItemId: item.id,
          sourceReference,
          chargeNumber: existing.chargeNumber,
          requestId: context.requestId,
          correlationId: context.correlationId
        },
        "Laboratory charge already exists for sample received item"
      );
      return { status: "existing", sourceReference, chargeNumber: existing.chargeNumber };
    }

    try {
      const serviceVersionId = await this.resolveServiceVersionId(context.hospitalId, item);
      const event = {
        patientId: item.labOrder.patientId,
        sourceModule: BillingSourceModule.LABORATORY,
        sourceDepartmentId: item.labTest.departmentId ?? undefined,
        sourceReference,
        items: [{ serviceVersionId, quantity: 1, sourceReference }]
      };

      await this.adapter.validate(context, event);
      const normalized = await this.adapter.normalize(context, event);
      const chargeSheet = await this.chargeIntake.submitToBillingCore(context, normalized);

      logger.info(
        {
          event: "LABORATORY_CHARGE_CREATED",
          hospitalId: context.hospitalId,
          labOrderNumber: item.labOrder.orderNumber,
          labOrderItemId: item.id,
          sourceReference,
          chargeSheetNumber: chargeSheet.chargeSheetNumber,
          requestId: context.requestId,
          correlationId: context.correlationId
        },
        "Laboratory charge created for sample received item"
      );

      return {
        status: "created",
        sourceReference,
        chargeSheetNumber: chargeSheet.chargeSheetNumber
      };
    } catch (error) {
      await this.recordChargeBlocked(context, item, sourceReference, error);
      throw error;
    }
  }

  private async resolveServiceVersionId(
    hospitalId: string,
    item: LabOrderItemWithOrder
  ): Promise<string> {
    const configurations = await this.repository.findActiveBillingConfigurations(
      hospitalId,
      LABORATORY_CONFIGURATION_CODES
    );
    const configurationValue = configurations.map(readConfigurationValue).find(Boolean);
    if (!configurationValue) {
      throw new BusinessRuleError("Active laboratory service mapping configuration is required");
    }

    const mapping = resolveEnterpriseBillingMapping(configurationValue, {
      hospitalId,
      departmentId: item.labTest.departmentId,
      configurationKey: item.testCodeSnapshot
    });
    const serviceVersion = await this.repository.findApprovedBillingServiceVersion(
      hospitalId,
      mapping.serviceVersionId
    );
    if (!serviceVersion) {
      throw new BusinessRuleError("Mapped laboratory service version is not active and approved");
    }
    return mapping.serviceVersionId;
  }

  private async recordChargeBlocked(
    context: LaboratoryChargeAutomationContext,
    item: LabOrderItemWithOrder,
    sourceReference: string,
    error: unknown
  ): Promise<void> {
    const errorMessage = error instanceof Error ? error.message : "Unknown laboratory charge failure";
    logger.warn(
      {
        event: "LABORATORY_CHARGE_BLOCKED_INVALID_BILLING_CONFIGURATION",
        hospitalId: context.hospitalId,
        labOrderNumber: item.labOrder.orderNumber,
        labOrderItemId: item.id,
        labTestCode: item.testCodeSnapshot,
        sourceReference,
        errorMessage,
        requestId: context.requestId,
        correlationId: context.correlationId
      },
      "Laboratory charge blocked by invalid billing configuration"
    );
    try {
      await this.auditRepository.create({
        actorUserId: context.actorUserId,
        hospitalId: context.hospitalId,
        action: errorMessage.toLowerCase().includes("mapping")
          ? "laboratory.billing_mapping.resolution_failed"
          : "laboratory.charge.blocked.invalid_billing_configuration",
        resourceType: "lab_order_item",
        resourceId: item.id,
        metadata: {
          labOrderNumber: item.labOrder.orderNumber,
          labTestCode: item.testCodeSnapshot,
          sourceReference,
          errorMessage
        }
      });
    } catch (auditError) {
      logger.warn(
        {
          event: "LABORATORY_CHARGE_BLOCKED_AUDIT_FAILED",
          hospitalId: context.hospitalId,
          labOrderItemId: item.id,
          sourceReference,
          errorMessage: auditError instanceof Error ? auditError.message : "Unknown audit failure"
        },
        "Unable to audit blocked laboratory charge"
      );
    }
  }

  private validateContext(context: LaboratoryChargeAutomationContext): void {
    if (!context.hospitalId) throw new BusinessRuleError("Hospital context is required");
    if (!context.actorUserId) throw new BusinessRuleError("Actor context is required");
  }

  private validateItem(hospitalId: string, item: LabOrderItemWithOrder): void {
    if (item.labOrder.hospitalId !== hospitalId) {
      throw new BusinessRuleError("Laboratory hospital scope mismatch");
    }
    if (item.labOrder.deletedAt) {
      throw new BusinessRuleError("Deleted lab orders cannot create laboratory charges");
    }
    if (!item.labOrder.patientId) throw new BusinessRuleError("Lab order patient is required");
    if (!item.labOrder.orderNumber)
      throw new BusinessRuleError("Lab order business identifier is required");
    if (!item.testCodeSnapshot)
      throw new BusinessRuleError("Lab test business identifier is required");
  }
}

export function laboratorySourceReference(orderNumber: string, lineNumber: number): string {
  return `${orderNumber}:ITEM:${lineNumber.toString()}:LAB`;
}

function readConfigurationValue(configuration: { readonly configurationValue: unknown }): unknown {
  const value = configuration.configurationValue;
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  return value;
}

export const laboratoryChargeAutomationService = new LaboratoryChargeAutomationService();
