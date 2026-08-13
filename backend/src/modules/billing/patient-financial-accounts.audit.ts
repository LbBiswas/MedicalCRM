import { logger } from "../../config/logger";
import { AuditRepository } from "../audit/audit.repository";

export const PFA_AUDIT_EVENTS = {
  PFA_CREATED: "PFA_CREATED",
  PFA_REUSED: "PFA_REUSED",
  PFA_PROVISION_FAILED: "PFA_PROVISION_FAILED",
  REGISTRATION_PFA_SUCCESS: "REGISTRATION_PFA_SUCCESS",
  REGISTRATION_PFA_FAILED: "REGISTRATION_PFA_FAILED"
} as const;

export type PatientFinancialAccountAuditEvent =
  (typeof PFA_AUDIT_EVENTS)[keyof typeof PFA_AUDIT_EVENTS];

interface PatientFinancialAccountAuditBase {
  readonly hospitalId: string;
  readonly patientId: string;
  readonly actorUserId?: string;
  readonly requestId?: string;
  readonly correlationId?: string;
}

export interface PatientFinancialAccountProvisionSuccessAuditInput extends PatientFinancialAccountAuditBase {
  readonly pfaId: string;
}

export interface PatientFinancialAccountProvisionFailureAuditInput extends PatientFinancialAccountAuditBase {
  readonly errorCode?: string;
  readonly errorMessage: string;
}

export class PatientFinancialAccountAuditService {
  public constructor(private readonly auditRepository = new AuditRepository()) {}

  public async recordCreated(
    input: PatientFinancialAccountProvisionSuccessAuditInput
  ): Promise<void> {
    await this.recordSuccess(PFA_AUDIT_EVENTS.PFA_CREATED, input);
  }

  public async recordReused(
    input: PatientFinancialAccountProvisionSuccessAuditInput
  ): Promise<void> {
    await this.recordSuccess(PFA_AUDIT_EVENTS.PFA_REUSED, input);
  }

  public async recordProvisionFailed(
    input: PatientFinancialAccountProvisionFailureAuditInput
  ): Promise<void> {
    await this.recordFailure(PFA_AUDIT_EVENTS.PFA_PROVISION_FAILED, input);
  }

  public async recordRegistrationSuccess(
    input: PatientFinancialAccountProvisionSuccessAuditInput
  ): Promise<void> {
    await this.recordSuccess(PFA_AUDIT_EVENTS.REGISTRATION_PFA_SUCCESS, input);
  }

  public async recordRegistrationFailed(
    input: PatientFinancialAccountProvisionFailureAuditInput
  ): Promise<void> {
    await this.recordFailure(PFA_AUDIT_EVENTS.REGISTRATION_PFA_FAILED, input);
  }

  private async recordSuccess(
    event: PatientFinancialAccountAuditEvent,
    input: PatientFinancialAccountProvisionSuccessAuditInput
  ): Promise<void> {
    await this.bestEffortRecord(event, input.pfaId, {
      ...this.baseMetadata(input),
      pfaId: input.pfaId
    });
  }

  private async recordFailure(
    event: PatientFinancialAccountAuditEvent,
    input: PatientFinancialAccountProvisionFailureAuditInput
  ): Promise<void> {
    await this.bestEffortRecord(event, undefined, {
      ...this.baseMetadata(input),
      errorCode: input.errorCode,
      errorMessage: input.errorMessage
    });
  }

  private baseMetadata(input: PatientFinancialAccountAuditBase): Record<string, unknown> {
    return {
      timestamp: new Date().toISOString(),
      requestId: input.requestId,
      correlationId: input.correlationId,
      hospitalId: input.hospitalId,
      patientId: input.patientId,
      actorUserId: input.actorUserId
    };
  }

  private async bestEffortRecord(
    event: PatientFinancialAccountAuditEvent,
    resourceId: string | undefined,
    metadata: Record<string, unknown>
  ): Promise<void> {
    const logPayload = {
      event,
      requestId: metadata.requestId,
      correlationId: metadata.correlationId,
      hospitalId: metadata.hospitalId,
      patientId: metadata.patientId,
      pfaId: metadata.pfaId,
      actorUserId: metadata.actorUserId,
      errorCode: metadata.errorCode,
      errorMessage: metadata.errorMessage
    };

    try {
      await this.auditRepository.create({
        requestId: metadata.requestId as string | undefined,
        correlationId: metadata.correlationId as string | undefined,
        actorUserId: metadata.actorUserId as string | undefined,
        hospitalId: metadata.hospitalId as string | undefined,
        action: event,
        resourceType: "patient_financial_account",
        resourceId,
        metadata
      });
      logger.info(logPayload, "PFA provisioning audit event recorded");
    } catch (error) {
      logger.error({ ...logPayload, err: error }, "PFA provisioning audit event failed");
    }
  }
}

export const patientFinancialAccountAuditService = new PatientFinancialAccountAuditService();
