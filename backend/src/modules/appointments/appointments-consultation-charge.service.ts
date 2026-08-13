import { BillingSourceModule, type BillingConfiguration } from "@prisma/client";
import { BusinessRuleError } from "../../shared/errors/app-error";
import { logger } from "../../config/logger";
import {
  financialChargeIntakeService,
  type FinancialChargeIntakeService
} from "../billing/charge-intake.service";
import { resolveEnterpriseBillingMapping } from "../billing/billing-configuration-mapping";
import { AppointmentsRepository } from "./appointments.repository";

const CONSULTATION_CONFIGURATION_CODES = [
  "OPD_CONSULTATION_SERVICE_MAPPING",
  "CONSULTATION_SERVICE_MAPPING"
] as const;

export interface AppointmentConsultationChargeContext {
  readonly hospitalId: string;
  readonly actorUserId: string;
  readonly requestId?: string;
  readonly correlationId?: string;
}

export interface ConsultationChargeAppointment {
  readonly id: string;
  readonly hospitalId: string;
  readonly patientId: string;
  readonly doctorId: string;
  readonly departmentId: string | null;
  readonly appointmentNumber: string;
  readonly status: string;
  readonly deletedAt: Date | null;
}

export interface ConsultationChargeAutomationResult {
  readonly status: "created" | "existing" | "skipped";
  readonly sourceReference?: string;
  readonly chargeNumber?: string;
  readonly chargeSheetNumber?: string;
}

type RepositoryPort = Pick<
  AppointmentsRepository,
  | "findPatientChargeBySourceReference"
  | "findActiveBillingConfigurations"
  | "findApprovedBillingServiceVersion"
>;

type ChargeIntakePort = Pick<FinancialChargeIntakeService, "submitToBillingCore">;

export class AppointmentConsultationChargeAutomationService {
  public constructor(
    private readonly repository: RepositoryPort = new AppointmentsRepository(),
    private readonly chargeIntake: ChargeIntakePort = financialChargeIntakeService
  ) {}

  public async provisionForConfirmedAppointment(
    context: AppointmentConsultationChargeContext,
    appointment: ConsultationChargeAppointment
  ): Promise<ConsultationChargeAutomationResult> {
    if (appointment.status !== "confirmed") return { status: "skipped" };

    this.validateContext(context);
    this.validateAppointment(context.hospitalId, appointment);

    const sourceReference = consultationSourceReference(appointment.appointmentNumber);
    const existing = await this.repository.findPatientChargeBySourceReference(
      context.hospitalId,
      sourceReference
    );
    if (existing) {
      logger.info(
        {
          event: "CONSULTATION_CHARGE_REUSED",
          hospitalId: context.hospitalId,
          appointmentNumber: appointment.appointmentNumber,
          sourceReference,
          chargeNumber: existing.chargeNumber,
          requestId: context.requestId,
          correlationId: context.correlationId
        },
        "Consultation charge already exists for confirmed appointment"
      );
      return { status: "existing", sourceReference, chargeNumber: existing.chargeNumber };
    }

    const serviceVersionId = await this.resolveServiceVersionId(context.hospitalId, appointment);
    const chargeSheet = await this.chargeIntake.submitToBillingCore(context, {
      patientId: appointment.patientId,
      sourceModule: BillingSourceModule.APPOINTMENT,
      sourceDepartmentId: appointment.departmentId ?? undefined,
      sourceReference,
      items: [{ serviceVersionId, quantity: 1, sourceReference }]
    });

    logger.info(
      {
        event: "CONSULTATION_CHARGE_CREATED",
        hospitalId: context.hospitalId,
        appointmentNumber: appointment.appointmentNumber,
        sourceReference,
        chargeSheetNumber: chargeSheet.chargeSheetNumber,
        requestId: context.requestId,
        correlationId: context.correlationId
      },
      "Consultation charge created for confirmed appointment"
    );

    return {
      status: "created",
      sourceReference,
      chargeSheetNumber: chargeSheet.chargeSheetNumber
    };
  }

  private async resolveServiceVersionId(
    hospitalId: string,
    appointment: ConsultationChargeAppointment
  ): Promise<string> {
    const configurations = await this.repository.findActiveBillingConfigurations(
      hospitalId,
      CONSULTATION_CONFIGURATION_CODES
    );
    const configurationValue = configurations.map(readConfigurationValue).find(Boolean);
    if (!configurationValue) {
      throw new BusinessRuleError("Active consultation service mapping configuration is required");
    }
    const mapping = resolveEnterpriseBillingMapping(configurationValue, {
      hospitalId,
      doctorId: appointment.doctorId,
      departmentId: appointment.departmentId
    });
    const serviceVersion = await this.repository.findApprovedBillingServiceVersion(
      hospitalId,
      mapping.serviceVersionId
    );
    if (!serviceVersion) {
      throw new BusinessRuleError("Mapped consultation service version is not active and approved");
    }
    return mapping.serviceVersionId;
  }

  private validateContext(context: AppointmentConsultationChargeContext): void {
    if (!context.hospitalId) throw new BusinessRuleError("Hospital context is required");
    if (!context.actorUserId) throw new BusinessRuleError("Actor context is required");
  }

  private validateAppointment(
    hospitalId: string,
    appointment: ConsultationChargeAppointment
  ): void {
    if (appointment.hospitalId !== hospitalId) {
      throw new BusinessRuleError("Appointment hospital scope mismatch");
    }
    if (appointment.deletedAt) {
      throw new BusinessRuleError("Deleted appointments cannot create consultation charges");
    }
    if (!appointment.patientId) throw new BusinessRuleError("Appointment patient is required");
    if (!appointment.doctorId) throw new BusinessRuleError("Appointment doctor is required");
    if (!appointment.departmentId)
      throw new BusinessRuleError("Appointment department is required");
    if (!appointment.appointmentNumber) {
      throw new BusinessRuleError("Appointment business identifier is required");
    }
  }
}

function consultationSourceReference(appointmentNumber: string): string {
  return `${appointmentNumber}:CONSULTATION`;
}

function readConfigurationValue(configuration: BillingConfiguration): unknown {
  const value = configuration.configurationValue;
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  return value;
}

export const appointmentConsultationChargeAutomationService =
  new AppointmentConsultationChargeAutomationService();
