import { randomUUID } from "node:crypto";
import type { MedicalRecord } from "@prisma/client";
import type { Request } from "express";
import { runInTransaction, type TransactionClient } from "../../database/transaction";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import type { AuditLogInput } from "../audit/audit.repository";
import { AuditRepository } from "../audit/audit.repository";
import {
  ENCOUNTER_STATUS,
  ENCOUNTER_TYPE,
  MEDICAL_RECORD_STATUS,
  RECORD_TYPE
} from "../medical-records/medical-records.constants";
import type { EncounterResponseDTO, MedicalRecordResponse } from "../medical-records/medical-records.dto";
import { mapEncounter, mapMedicalRecord } from "../medical-records/medical-records.mapper";
import {
  PrismaEncounterRepository,
  PrismaMedicalRecordsRepository
} from "../medical-records/medical-records.repository";
import type {
  EncounterRepository,
  MedicalRecordsRepository
} from "../medical-records/medical-records.repository.interface";
import type { PrescriptionResponseDto } from "../prescriptions/prescriptions.dto";
import { mapPrescription } from "../prescriptions/prescriptions.mapper";
import { prescriptionService, type PrescriptionService } from "../prescriptions/prescriptions.service";
import { doctorIdentityService, type DoctorIdentityService } from "./doctor-identity.service";
import {
  doctorPatientAuthorizationService,
  type DoctorPatientAuthorizationService
} from "./doctor-patient-authorization.service";
import {
  DoctorWorkspaceRepository,
  type DoctorAuthorizedLabHistoryRecord,
  type DoctorAuthorizedRadiologyHistoryRecord
} from "./doctor-workspace.repository";
import type {
  DoctorWorkspaceClinicalHistoryQueryInput,
  DoctorWorkspaceConsultationFinalizeInput,
  DoctorWorkspaceConsultationPrescriptionCreateInput,
  DoctorWorkspaceConsultationStartInput,
  DoctorWorkspaceConsultationUpdateInput
} from "./doctor-workspace.validators";

const ENCOUNTER_PREFIX = "ENC";
const CLINICAL_START_STATUS = "checked_in";

export interface DoctorConsultationResponse {
  readonly encounter: EncounterResponseDTO;
  readonly medicalRecord: MedicalRecordResponse;
  readonly created: boolean;
}

export interface DoctorClinicalHistoryResponse {
  readonly medicalRecords: {
    readonly content: readonly MedicalRecordResponse[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
  };
  readonly prescriptions: {
    readonly content: readonly PrescriptionResponseDto[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
  };
  readonly laboratory: {
    readonly content: readonly DoctorLabHistoryResponse[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
  };
  readonly radiology: {
    readonly content: readonly DoctorRadiologyHistoryResponse[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
  };
}

export interface DoctorLabHistoryResponse {
  readonly orderNumber: string;
  readonly orderStatus: string;
  readonly lineNumber: number;
  readonly itemStatus: string;
  readonly orderDate: string;
  readonly testName: string;
  readonly testCode: string;
  readonly category: string;
  readonly resultStatus: "NOT_ENTERED" | "ENTERED" | "VERIFIED" | "PUBLISHED";
  readonly resultText: string | null;
  readonly resultJson: Record<string, unknown> | null;
  readonly unit: string | null;
  readonly referenceRange: string | null;
  readonly interpretation: string | null;
  readonly abnormalFlag: boolean;
  readonly verifiedAt: string | null;
  readonly publishedAt: string | null;
}

export interface DoctorRadiologyHistoryResponse {
  readonly orderNumber: string;
  readonly orderStatus: string;
  readonly lineNumber: number;
  readonly itemStatus: string;
  readonly orderDate: string;
  readonly testName: string;
  readonly testCode: string;
  readonly serviceNumber: string | null;
  readonly serviceName: string | null;
  readonly serviceCategory: string | null;
  readonly category: string;
  readonly resultStatus: "NOT_ENTERED" | "ENTERED" | "APPROVED" | "PUBLISHED";
  readonly resultText: string | null;
  readonly findings: string | null;
  readonly impression: string | null;
  readonly recommendation: string | null;
  readonly approvedAt: string | null;
  readonly publishedAt: string | null;
}

interface RepositoryFactory {
  readonly encounter: (client?: TransactionClient) => EncounterRepository;
  readonly medicalRecord: (client?: TransactionClient) => MedicalRecordsRepository;
  readonly audit: (client?: TransactionClient) => AuditWriter;
}

interface AuditWriter {
  readonly create: (input: AuditLogInput) => Promise<void>;
}

type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

function buildEncounterNumber(): string {
  const year = new Date().getUTCFullYear().toString();
  return `${ENCOUNTER_PREFIX}${year}-${randomUUID()}`;
}

function todayDateOnly(): Date {
  return new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);
}

function parseDateOnly(value?: string): Date {
  return value ? new Date(`${value}T00:00:00.000Z`) : todayDateOnly();
}

function auditInput(
  request: Request,
  action: string,
  resourceType: string,
  resourceId: string,
  metadata: Record<string, unknown>
): AuditLogInput {
  return {
    requestId: request.context.requestId,
    correlationId: request.context.correlationId,
    actorUserId: request.context.user?.id,
    hospitalId: request.context.hospital?.id,
    action,
    resourceType,
    resourceId,
    metadata,
    ipAddress: request.ip,
    userAgent: request.get("user-agent")
  };
}

export class DoctorConsultationService {
  public constructor(
    private readonly workspaceRepository = new DoctorWorkspaceRepository(),
    private readonly identityService: Pick<DoctorIdentityService, "resolveFromRequest"> =
      doctorIdentityService,
    private readonly repositories: RepositoryFactory = {
      encounter: (client?: TransactionClient) => new PrismaEncounterRepository(client),
      medicalRecord: (client?: TransactionClient) => new PrismaMedicalRecordsRepository(client),
      audit: (client?: TransactionClient) => new AuditRepository(client)
    },
    private readonly transactionRunner: TransactionRunner = runInTransaction,
    private readonly prescriptions: Pick<PrescriptionService, "createPrescription"> =
      prescriptionService,
    private readonly patientAuthorization: Pick<
      DoctorPatientAuthorizationService,
      "authorizePatientByNumber"
    > = doctorPatientAuthorizationService
  ) {}

  public async start(
    request: Request,
    appointmentNumber: string,
    input: DoctorWorkspaceConsultationStartInput
  ): Promise<DoctorConsultationResponse> {
    const identity = await this.identityService.resolveFromRequest(request);
    const appointment = await this.workspaceRepository.findAppointmentForClinicalStart({
      hospitalId: identity.hospitalId,
      doctorId: identity.doctor.id,
      appointmentNumber
    });
    if (!appointment) throw new NotFoundError("Appointment not found");
    if (appointment.status !== CLINICAL_START_STATUS) {
      throw new BusinessRuleError("Consultation can start only after appointment check-in");
    }

    return this.transactionRunner(async (client) => {
      const encounterRepository = this.repositories.encounter(client);
      const medicalRecordRepository = this.repositories.medicalRecord(client);
      const auditRepository = this.repositories.audit(client);
      const existingEncounter = await encounterRepository.findByAppointment(
        identity.hospitalId,
        appointment.id
      );
      const encounter =
        existingEncounter ??
        (await encounterRepository.create({
          hospital: { connect: { id: identity.hospitalId } },
          patient: { connect: { id: appointment.patientId } },
          doctor: { connect: { id: identity.doctor.id } },
          appointment: { connect: { id: appointment.id } },
          encounterNumber: buildEncounterNumber(),
          encounterType: ENCOUNTER_TYPE.OPD,
          status: ENCOUNTER_STATUS.OPEN,
          chiefComplaint: input.chiefComplaint,
          startedAt: new Date()
        }));

      if (encounter.patientId !== appointment.patientId || encounter.doctorId !== identity.doctor.id) {
        throw new ConflictError("Existing encounter does not match appointment ownership");
      }

      const existingRecord = await medicalRecordRepository.findPrimaryByEncounter(
        identity.hospitalId,
        encounter.id
      );
      const medicalRecord =
        existingRecord ??
        (await medicalRecordRepository.create({
          hospital: { connect: { id: identity.hospitalId } },
          patient: { connect: { id: appointment.patientId } },
          doctor: { connect: { id: identity.doctor.id } },
          appointment: { connect: { id: appointment.id } },
          encounter: { connect: { id: encounter.id } },
          recordType: RECORD_TYPE.OPD,
          diagnosis: "",
          treatment: "",
          recordDate: parseDateOnly(input.recordDate),
          status: MEDICAL_RECORD_STATUS.DRAFT,
          version: 1,
          creator: { connect: { id: identity.userId } }
        }));

      await auditRepository.create(
        auditInput(request, "doctor_workspace.consultation.start", "medical_record", medicalRecord.id, {
          appointmentId: appointment.id,
          appointmentNumber: appointment.appointmentNumber,
          encounterId: encounter.id,
          encounterCreated: !existingEncounter,
          medicalRecordCreated: !existingRecord,
          patientId: appointment.patientId,
          doctorId: identity.doctor.id
        })
      );

      return {
        encounter: mapEncounter(encounter),
        medicalRecord: mapMedicalRecord(medicalRecord),
        created: !existingRecord
      };
    });
  }

  public async get(request: Request, medicalRecordId: string): Promise<MedicalRecordResponse> {
    const identity = await this.identityService.resolveFromRequest(request);
    const record = await this.findOwnedRecord(identity.hospitalId, identity.doctor.id, medicalRecordId);
    await this.repositories.audit().create(
      auditInput(request, "doctor_workspace.consultation.read", "medical_record", record.id, {
        patientId: record.patientId,
        doctorId: record.doctorId,
        encounterId: record.encounterId,
        status: record.status,
        version: record.version
      })
    );
    return mapMedicalRecord(record);
  }

  public async save(
    request: Request,
    medicalRecordId: string,
    input: DoctorWorkspaceConsultationUpdateInput
  ): Promise<MedicalRecordResponse> {
    const identity = await this.identityService.resolveFromRequest(request);
    const existing = await this.findOwnedRecord(identity.hospitalId, identity.doctor.id, medicalRecordId);
    this.ensureEditable(existing);
    this.ensureExpectedVersion(existing, input.expectedVersion);

    const record = await this.repositories.medicalRecord().update(medicalRecordId, {
      diagnosis: input.diagnosis,
      treatment: input.treatment,
      notes: input.notes,
      status: MEDICAL_RECORD_STATUS.IN_PROGRESS,
      version: { increment: 1 }
    });
    await this.repositories.audit().create(
      auditInput(request, "doctor_workspace.consultation.save", "medical_record", record.id, {
        patientId: record.patientId,
        doctorId: record.doctorId,
        encounterId: record.encounterId,
        previousVersion: existing.version,
        nextVersion: record.version
      })
    );
    return mapMedicalRecord(record);
  }

  public async finalize(
    request: Request,
    medicalRecordId: string,
    input: DoctorWorkspaceConsultationFinalizeInput
  ): Promise<MedicalRecordResponse> {
    const identity = await this.identityService.resolveFromRequest(request);
    const existing = await this.findOwnedRecord(identity.hospitalId, identity.doctor.id, medicalRecordId);
    this.ensureEditable(existing);
    this.ensureExpectedVersion(existing, input.expectedVersion);
    const diagnosis = input.diagnosis ?? existing.diagnosis;
    const treatment = input.treatment ?? existing.treatment;
    if (!diagnosis.trim()) throw new BusinessRuleError("Diagnosis is required before finalization");
    if (!treatment.trim()) throw new BusinessRuleError("Treatment is required before finalization");

    return this.transactionRunner(async (client) => {
      const medicalRecordRepository = this.repositories.medicalRecord(client);
      const auditRepository = this.repositories.audit(client);
      const record = await medicalRecordRepository.update(medicalRecordId, {
        diagnosis,
        treatment,
        notes: input.notes,
        status: MEDICAL_RECORD_STATUS.COMPLETED,
        version: { increment: 1 }
      });
      await auditRepository.create(
        auditInput(request, "doctor_workspace.consultation.finalize", "medical_record", record.id, {
          patientId: record.patientId,
          doctorId: record.doctorId,
          encounterId: record.encounterId,
          previousStatus: existing.status,
          nextStatus: record.status,
          previousVersion: existing.version,
          nextVersion: record.version
        })
      );
      return mapMedicalRecord(record);
    });
  }

  public async createPrescription(
    request: Request,
    medicalRecordId: string,
    input: DoctorWorkspaceConsultationPrescriptionCreateInput
  ): Promise<PrescriptionResponseDto> {
    const identity = await this.identityService.resolveFromRequest(request);
    const record = await this.findOwnedRecord(identity.hospitalId, identity.doctor.id, medicalRecordId);
    if (!record.encounterId) {
      throw new ConflictError("Consultation prescription requires an encounter");
    }
    const prescription = await this.prescriptions.createPrescription(
      { actorUserId: identity.userId, hospitalId: identity.hospitalId },
      {
        patientId: record.patientId,
        doctorId: identity.doctor.id,
        encounterId: record.encounterId,
        medicalRecordId: record.id,
        status: input.status,
        notes: input.notes,
        prescribedAt: input.prescribedAt,
        items: input.items
      }
    );
    await this.repositories.audit().create(
      auditInput(request, "doctor_workspace.prescription.create", "prescription", prescription.id, {
        patientId: prescription.patientId,
        doctorId: prescription.doctorId,
        encounterId: prescription.encounterId,
        medicalRecordId: prescription.medicalRecordId,
        itemCount: prescription.items.length
      })
    );
    return prescription;
  }

  public async clinicalHistory(
    request: Request,
    patientNumber: string,
    input: DoctorWorkspaceClinicalHistoryQueryInput
  ): Promise<DoctorClinicalHistoryResponse> {
    const authorization = await this.patientAuthorization.authorizePatientByNumber(
      request,
      patientNumber
    );
    const result = await this.workspaceRepository.findAuthorizedClinicalHistory({
      hospitalId: authorization.hospitalId,
      doctorId: authorization.doctorId,
      patientId: authorization.patientId,
      skip: input.page * input.size,
      take: input.size
    });
    await this.repositories.audit().create(
      auditInput(request, "doctor_workspace.clinical_history.read", "patient", authorization.patientId, {
        patientNumber: authorization.patientNumber,
        relationshipSource: authorization.relationshipSource,
        relationshipStatus: authorization.relationshipStatus,
        medicalRecordCount: result.medicalRecordCount,
        prescriptionCount: result.prescriptionCount,
        labHistoryCount: result.labHistoryCount,
        radiologyHistoryCount: result.radiologyHistoryCount
      })
    );
    return {
      medicalRecords: {
        content: result.medicalRecords.map(mapMedicalRecord),
        page: input.page,
        size: input.size,
        totalElements: result.medicalRecordCount,
        totalPages: Math.ceil(result.medicalRecordCount / input.size)
      },
      prescriptions: {
        content: result.prescriptions.map(mapPrescription),
        page: input.page,
        size: input.size,
        totalElements: result.prescriptionCount,
        totalPages: Math.ceil(result.prescriptionCount / input.size)
      },
      laboratory: {
        content: result.labHistory.map(mapDoctorLabHistory),
        page: input.page,
        size: input.size,
        totalElements: result.labHistoryCount,
        totalPages: Math.ceil(result.labHistoryCount / input.size)
      },
      radiology: {
        content: result.radiologyHistory.map(mapDoctorRadiologyHistory),
        page: input.page,
        size: input.size,
        totalElements: result.radiologyHistoryCount,
        totalPages: Math.ceil(result.radiologyHistoryCount / input.size)
      }
    };
  }

  private async findOwnedRecord(
    hospitalId: string,
    doctorId: string,
    medicalRecordId: string
  ): Promise<MedicalRecord> {
    const record = await this.workspaceRepository.findDoctorMedicalRecordById({
      hospitalId,
      doctorId,
      medicalRecordId
    });
    if (!record) throw new NotFoundError("Consultation not found");
    return record;
  }

  private ensureEditable(record: MedicalRecord): void {
    if (
      record.status === MEDICAL_RECORD_STATUS.COMPLETED ||
      record.status === MEDICAL_RECORD_STATUS.LOCKED ||
      record.lockedAt
    ) {
      throw new BusinessRuleError("Finalized consultations cannot be modified");
    }
  }

  private ensureExpectedVersion(record: MedicalRecord, expectedVersion: number): void {
    if (record.version !== expectedVersion) {
      throw new ConflictError("Consultation version conflict");
    }
  }
}

export const doctorConsultationService = new DoctorConsultationService();

function iso(value: Date | null | undefined): string | null {
  return value ? value.toISOString() : null;
}

function jsonObject(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function labResultStatus(
  result: DoctorAuthorizedLabHistoryRecord["result"]
): DoctorLabHistoryResponse["resultStatus"] {
  if (!result) return "NOT_ENTERED";
  if (result.publishedAt) return "PUBLISHED";
  if (result.verifiedAt) return "VERIFIED";
  return "ENTERED";
}

function radiologyResultStatus(
  result: DoctorAuthorizedRadiologyHistoryRecord["result"]
): DoctorRadiologyHistoryResponse["resultStatus"] {
  if (!result) return "NOT_ENTERED";
  if (result.publishedAt) return "PUBLISHED";
  if (result.approvedAt) return "APPROVED";
  return "ENTERED";
}

function mapDoctorLabHistory(record: DoctorAuthorizedLabHistoryRecord): DoctorLabHistoryResponse {
  return {
    orderNumber: record.labOrder.orderNumber,
    orderStatus: record.labOrder.status,
    lineNumber: record.lineNumber,
    itemStatus: record.status,
    orderDate: record.labOrder.orderDate.toISOString(),
    testName: record.testNameSnapshot,
    testCode: record.testCodeSnapshot,
    category: record.categorySnapshot,
    resultStatus: labResultStatus(record.result),
    resultText: record.result?.resultText ?? null,
    resultJson: jsonObject(record.result?.resultJson),
    unit: record.result?.unit ?? null,
    referenceRange: record.result?.referenceRange ?? null,
    interpretation: record.result?.interpretation ?? null,
    abnormalFlag: record.result?.abnormalFlag ?? false,
    verifiedAt: iso(record.result?.verifiedAt),
    publishedAt: iso(record.result?.publishedAt)
  };
}

function mapDoctorRadiologyHistory(
  record: DoctorAuthorizedRadiologyHistoryRecord
): DoctorRadiologyHistoryResponse {
  return {
    orderNumber: record.radiologyOrder.orderNumber,
    orderStatus: record.radiologyOrder.status,
    lineNumber: record.lineNumber,
    itemStatus: record.status,
    orderDate: record.radiologyOrder.orderDate.toISOString(),
    testName: record.testNameSnapshot,
    testCode: record.testCodeSnapshot,
    serviceNumber: record.serviceNumberSnapshot,
    serviceName: record.serviceNameSnapshot,
    serviceCategory: record.serviceCategorySnapshot,
    category: record.categorySnapshot,
    resultStatus: radiologyResultStatus(record.result),
    resultText: record.result?.resultText ?? null,
    findings: record.result?.findings ?? null,
    impression: record.result?.impression ?? null,
    recommendation: record.result?.recommendation ?? null,
    approvedAt: iso(record.result?.approvedAt),
    publishedAt: iso(record.result?.publishedAt)
  };
}
