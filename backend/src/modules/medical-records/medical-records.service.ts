import { randomUUID } from "node:crypto";
import type { Encounter, MedicalRecord } from "@prisma/client";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import type { TransactionClient } from "../../database/transaction";
import { runInTransaction } from "../../database/transaction";
import type { AuditLogInput } from "../audit/audit.repository";
import { AuditRepository } from "../audit/audit.repository";
import { AppointmentsRepository } from "../appointments/appointments.repository";
import { DoctorsRepository } from "../doctors/doctors.repository";
import { HospitalsRepository } from "../hospitals/hospitals.repository";
import { PatientsRepository } from "../patients/patients.repository";
import {
  ENCOUNTER_STATUS,
  ENCOUNTER_TYPE,
  MEDICAL_RECORD_STATUS
} from "./medical-records.constants";
import type {
  CreateMedicalRecordRequest,
  MedicalRecordListResponse,
  MedicalRecordResponse,
  UpdateMedicalRecordRequest
} from "./medical-records.dto";
import { mapMedicalRecord } from "./medical-records.mapper";
import { amendmentPolicy, lockPolicy, medicalRecordPolicy } from "./medical-records.policy";
import {
  PrismaEncounterRepository,
  PrismaMedicalRecordsRepository
} from "./medical-records.repository";
import type {
  EncounterRepository,
  MedicalRecordsRepository
} from "./medical-records.repository.interface";
import type { EncounterType, MedicalRecordStatus, RecordType } from "./medical-records.types";
import type { MedicalRecordSearchInput } from "./medical-records.validators";

const MAX_PAGE_SIZE = 100;
const DEFAULT_SORT = "recordDate,desc";
const ENCOUNTER_PREFIX = "ENC";

export interface ClinicalServiceContext {
  readonly requestId?: string;
  readonly correlationId?: string;
  readonly actorUserId: string;
  readonly hospitalId: string;
  readonly ipAddress?: string;
  readonly userAgent?: string;
}

export interface MedicalRecordUpdateCommand extends UpdateMedicalRecordRequest {
  readonly expectedVersion?: number;
}

export interface MedicalRecordLockCommand {
  readonly lockedBy: string;
  readonly expectedVersion?: number;
}

export interface MedicalRecordAmendmentCommand {
  readonly recordType: RecordType;
  readonly diagnosis: string;
  readonly treatment: string;
  readonly notes?: string;
  readonly recordDate: string;
  readonly createdBy: string;
  readonly expectedParentVersion?: number;
}

interface MedicalRecordSearchCommand extends MedicalRecordSearchInput {
  readonly sort?: readonly string[];
}

interface RepositoryFactory {
  readonly encounter: (client?: TransactionClient) => EncounterRepository;
  readonly medicalRecord: (client?: TransactionClient) => MedicalRecordsRepository;
  readonly audit: (client?: TransactionClient) => AuditWriter;
}

interface AuditWriter {
  readonly create: (input: AuditLogInput) => Promise<void>;
}

interface ReferenceRepositories {
  readonly hospitals: Pick<HospitalsRepository, "findById">;
  readonly patients: Pick<PatientsRepository, "findById">;
  readonly doctors: Pick<DoctorsRepository, "findById">;
  readonly appointments: Pick<AppointmentsRepository, "findById">;
}

type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

interface EncounterResolution {
  readonly encounter: Encounter;
  readonly created: boolean;
}

function toDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function buildEncounterNumber(): string {
  const year = new Date().getUTCFullYear().toString();
  return `${ENCOUNTER_PREFIX}${year}-${randomUUID()}`;
}

function encounterTypeFor(recordType: RecordType): EncounterType {
  return recordType === "emergency" ? ENCOUNTER_TYPE.EMERGENCY : ENCOUNTER_TYPE.OPD;
}

function parseSort(sort: readonly string[] = [DEFAULT_SORT]): {
  readonly field: "recordDate" | "createdAt" | "updatedAt" | "status";
  readonly direction: "asc" | "desc";
} {
  const [field = "recordDate", direction = "desc"] = (sort[0] ?? DEFAULT_SORT).split(",");
  const allowedFields = ["recordDate", "createdAt", "updatedAt", "status"] as const;
  if (!allowedFields.includes(field as (typeof allowedFields)[number])) {
    throw new BusinessRuleError("Invalid medical record sort field");
  }
  if (direction !== "asc" && direction !== "desc") {
    throw new BusinessRuleError("Invalid medical record sort direction");
  }
  return {
    field: field as "recordDate" | "createdAt" | "updatedAt" | "status",
    direction
  };
}

function auditInput(
  context: ClinicalServiceContext,
  action: string,
  resourceId: string,
  metadata: Record<string, unknown>
): AuditLogInput {
  return {
    requestId: context.requestId,
    correlationId: context.correlationId,
    actorUserId: context.actorUserId,
    hospitalId: context.hospitalId,
    action,
    resourceType: "medical_record",
    resourceId,
    metadata,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent
  };
}

export class EncounterService {
  public constructor(
    private readonly encounterRepository: EncounterRepository = new PrismaEncounterRepository(),
    private readonly appointmentsRepository: Pick<
      AppointmentsRepository,
      "findById"
    > = new AppointmentsRepository()
  ) {}

  public async findEncounter(
    context: ClinicalServiceContext,
    encounterId: string
  ): Promise<Encounter> {
    const encounter = await this.encounterRepository.findById(context.hospitalId, encounterId);
    if (!encounter) throw new NotFoundError("Encounter not found");
    return encounter;
  }

  public async validateEncounterOwnership(
    context: ClinicalServiceContext,
    encounterId: string,
    patientId: string
  ): Promise<Encounter> {
    const encounter = await this.findEncounter(context, encounterId);
    if (encounter.patientId !== patientId || encounter.hospitalId !== context.hospitalId) {
      throw new ConflictError("Encounter does not belong to the selected patient and hospital");
    }
    return encounter;
  }

  public async resolveExistingEncounter(
    context: ClinicalServiceContext,
    appointmentId?: string
  ): Promise<Encounter | null> {
    if (!appointmentId) return null;
    return this.encounterRepository.findByAppointment(context.hospitalId, appointmentId);
  }

  public async createEncounter(
    context: ClinicalServiceContext,
    input: {
      readonly patientId: string;
      readonly doctorId?: string;
      readonly appointmentId?: string;
      readonly recordType: RecordType;
      readonly repository?: EncounterRepository;
    }
  ): Promise<Encounter> {
    if (input.appointmentId) {
      const appointment = await this.appointmentsRepository.findById(
        context.hospitalId,
        input.appointmentId
      );
      if (!appointment) throw new NotFoundError("Appointment not found");
      if (appointment.patientId !== input.patientId) {
        throw new ConflictError("Appointment does not belong to the selected patient");
      }
      if (input.doctorId && appointment.doctorId !== input.doctorId) {
        throw new ConflictError("Appointment does not belong to the selected doctor");
      }
    }

    const repository = input.repository ?? this.encounterRepository;
    return repository.create({
      hospital: { connect: { id: context.hospitalId } },
      patient: { connect: { id: input.patientId } },
      doctor: input.doctorId ? { connect: { id: input.doctorId } } : undefined,
      appointment: input.appointmentId ? { connect: { id: input.appointmentId } } : undefined,
      encounterNumber: buildEncounterNumber(),
      encounterType: encounterTypeFor(input.recordType),
      status: ENCOUNTER_STATUS.OPEN,
      startedAt: new Date()
    });
  }
}

export class MedicalRecordService {
  public constructor(
    private readonly repositories: RepositoryFactory = {
      encounter: (client?: TransactionClient) => new PrismaEncounterRepository(client),
      medicalRecord: (client?: TransactionClient) => new PrismaMedicalRecordsRepository(client),
      audit: (client?: TransactionClient) => new AuditRepository(client)
    },
    private readonly references: ReferenceRepositories = {
      hospitals: new HospitalsRepository(),
      patients: new PatientsRepository(),
      doctors: new DoctorsRepository(),
      appointments: new AppointmentsRepository()
    },
    private readonly transactionRunner: TransactionRunner = runInTransaction
  ) {}

  public async registerMedicalRecord(
    context: ClinicalServiceContext,
    input: CreateMedicalRecordRequest
  ): Promise<MedicalRecordResponse> {
    this.validateTenant(context, input.hospitalId);
    this.validateRecordDate(input.recordDate);
    await this.validateReferences(context, input);

    return this.transactionRunner(async (client) => {
      const encounterRepository = this.repositories.encounter(client);
      const medicalRecordRepository = this.repositories.medicalRecord(client);
      const auditRepository = this.repositories.audit(client);
      const encounter = await this.resolveEncounter(context, input, encounterRepository);
      const record = await medicalRecordRepository.create({
        hospital: { connect: { id: context.hospitalId } },
        patient: { connect: { id: input.patientId } },
        doctor: { connect: { id: input.doctorId } },
        appointment: input.appointmentId ? { connect: { id: input.appointmentId } } : undefined,
        encounter: { connect: { id: encounter.encounter.id } },
        recordType: input.recordType,
        diagnosis: input.diagnosis,
        treatment: input.treatment,
        notes: input.notes,
        recordDate: toDateOnly(input.recordDate),
        status: MEDICAL_RECORD_STATUS.DRAFT,
        version: 1,
        creator: { connect: { id: context.actorUserId } }
      });
      await auditRepository.create(
        auditInput(context, "medical_records.create", record.id, {
          patientId: record.patientId,
          doctorId: record.doctorId,
          encounterId: record.encounterId,
          appointmentId: record.appointmentId,
          recordType: record.recordType,
          status: record.status,
          encounterCreated: encounter.created
        })
      );
      return mapMedicalRecord(record);
    });
  }

  public async search(input: MedicalRecordSearchCommand): Promise<MedicalRecordListResponse> {
    this.validatePagination(input.page, input.size);
    this.validateDateRange(input.dateFrom, input.dateTo);
    parseSort(input.sort);
    const result = await this.repositories.medicalRecord().search({
      hospitalId: input.hospitalId,
      patientId: input.patientId,
      doctorId: input.doctorId,
      appointmentId: input.appointmentId,
      encounterId: input.encounterId,
      recordType: input.recordType as RecordType | undefined,
      status: input.status as MedicalRecordStatus | undefined,
      dateFrom: input.dateFrom ? toDateOnly(input.dateFrom) : undefined,
      dateTo: input.dateTo ? toDateOnly(input.dateTo) : undefined,
      skip: input.page * input.size,
      take: input.size
    });
    return {
      content: result.content.map(mapMedicalRecord),
      page: input.page,
      size: input.size,
      totalElements: result.totalElements,
      totalPages: Math.ceil(result.totalElements / input.size)
    };
  }

  public async getDetail(
    context: ClinicalServiceContext,
    id: string
  ): Promise<MedicalRecordResponse> {
    const record = await this.findRecord(context, id);
    await this.repositories.audit().create(
      auditInput(context, "medical_records.read", record.id, {
        patientId: record.patientId,
        doctorId: record.doctorId,
        status: record.status,
        version: record.version
      })
    );
    return mapMedicalRecord(record);
  }

  public async update(
    context: ClinicalServiceContext,
    id: string,
    input: MedicalRecordUpdateCommand
  ): Promise<MedicalRecordResponse> {
    const existing = await this.findRecord(context, id);
    this.ensureUnlocked(existing);
    this.validateExpectedVersion(existing, input.expectedVersion);
    this.validateMeaningfulUpdate(existing, input);
    const nextStatus = input.status ?? (existing.status as MedicalRecordStatus);
    if (!medicalRecordPolicy.canTransition(existing.status as MedicalRecordStatus, nextStatus)) {
      throw new BusinessRuleError("Invalid medical record status transition");
    }
    const record = await this.repositories.medicalRecord().update(id, {
      diagnosis: input.diagnosis,
      treatment: input.treatment,
      notes: input.notes,
      status: input.status
    });
    await this.repositories.audit().create(
      auditInput(context, "medical_records.update", id, {
        patientId: record.patientId,
        doctorId: record.doctorId,
        previousStatus: existing.status,
        nextStatus: record.status,
        previousVersion: existing.version,
        nextVersion: record.version
      })
    );
    return mapMedicalRecord(record);
  }

  public async lock(
    context: ClinicalServiceContext,
    id: string,
    input: MedicalRecordLockCommand
  ): Promise<MedicalRecordResponse> {
    const existing = await this.findRecord(context, id);
    this.validateExpectedVersion(existing, input.expectedVersion);
    if (input.lockedBy !== context.actorUserId) {
      throw new ConflictError("Medical record lock actor does not match authenticated context");
    }
    if (!lockPolicy.canLock(existing.status as MedicalRecordStatus, existing.lockedAt)) {
      throw new BusinessRuleError("Only completed medical records may be locked");
    }

    return this.transactionRunner(async (client) => {
      const medicalRecordRepository = this.repositories.medicalRecord(client);
      const auditRepository = this.repositories.audit(client);
      const record = await medicalRecordRepository.update(id, {
        status: MEDICAL_RECORD_STATUS.LOCKED,
        lockedAt: new Date()
      });
      await auditRepository.create(
        auditInput(context, "medical_records.lock", id, {
          patientId: record.patientId,
          doctorId: record.doctorId,
          previousStatus: existing.status,
          nextStatus: record.status,
          version: record.version
        })
      );
      return mapMedicalRecord(record);
    });
  }

  public async amend(
    context: ClinicalServiceContext,
    id: string,
    input: MedicalRecordAmendmentCommand
  ): Promise<MedicalRecordResponse> {
    const parent = await this.findRecord(context, id);
    this.validateExpectedVersion(parent, input.expectedParentVersion);
    this.validateRecordDate(input.recordDate);
    if (!amendmentPolicy.canAmend(parent.status as MedicalRecordStatus, parent.lockedAt)) {
      throw new BusinessRuleError("Only locked medical records may be amended");
    }

    return this.transactionRunner(async (client) => {
      const medicalRecordRepository = this.repositories.medicalRecord(client);
      const auditRepository = this.repositories.audit(client);
      const amendment = await medicalRecordRepository.create({
        hospital: { connect: { id: context.hospitalId } },
        patient: { connect: { id: parent.patientId } },
        doctor: { connect: { id: parent.doctorId } },
        appointment: parent.appointmentId ? { connect: { id: parent.appointmentId } } : undefined,
        encounter: parent.encounterId ? { connect: { id: parent.encounterId } } : undefined,
        parentRecord: { connect: { id: parent.id } },
        recordType: input.recordType,
        diagnosis: input.diagnosis,
        treatment: input.treatment,
        notes: input.notes,
        recordDate: toDateOnly(input.recordDate),
        status: MEDICAL_RECORD_STATUS.DRAFT,
        version: parent.version + 1,
        creator: { connect: { id: input.createdBy } }
      });
      await auditRepository.create(
        auditInput(context, "medical_records.amend", amendment.id, {
          parentRecordId: parent.id,
          patientId: parent.patientId,
          doctorId: parent.doctorId,
          parentVersion: parent.version,
          amendmentVersion: amendment.version,
          recordType: amendment.recordType,
          status: amendment.status
        })
      );
      return mapMedicalRecord(amendment);
    });
  }

  private async findRecord(context: ClinicalServiceContext, id: string): Promise<MedicalRecord> {
    const record = await this.repositories.medicalRecord().findById(context.hospitalId, id);
    if (!record) throw new NotFoundError("Medical record not found");
    return record;
  }

  private async resolveEncounter(
    context: ClinicalServiceContext,
    input: CreateMedicalRecordRequest,
    encounterRepository: EncounterRepository
  ): Promise<EncounterResolution> {
    if (input.encounterId) {
      const encounter = await encounterRepository.findById(context.hospitalId, input.encounterId);
      if (!encounter) throw new NotFoundError("Encounter not found");
      if (encounter.patientId !== input.patientId) {
        throw new ConflictError("Encounter does not belong to the selected patient");
      }
      return { encounter, created: false };
    }

    if (input.appointmentId) {
      const existing = await encounterRepository.findByAppointment(
        context.hospitalId,
        input.appointmentId
      );
      if (existing) return { encounter: existing, created: false };
    }

    const encounterService = new EncounterService(
      encounterRepository,
      this.references.appointments
    );
    const encounter = await encounterService.createEncounter(context, {
      patientId: input.patientId,
      doctorId: input.doctorId,
      appointmentId: input.appointmentId,
      recordType: input.recordType,
      repository: encounterRepository
    });
    return { encounter, created: true };
  }

  private async validateReferences(
    context: ClinicalServiceContext,
    input: CreateMedicalRecordRequest
  ): Promise<void> {
    const [hospital, patient, doctor, appointment] = await Promise.all([
      this.references.hospitals.findById(context.hospitalId),
      this.references.patients.findById(context.hospitalId, input.patientId),
      this.references.doctors.findById(context.hospitalId, input.doctorId),
      input.appointmentId
        ? this.references.appointments.findById(context.hospitalId, input.appointmentId)
        : Promise.resolve(null)
    ]);
    if (!hospital) throw new NotFoundError("Hospital not found");
    if (!patient) throw new NotFoundError("Patient not found");
    if (!doctor) throw new NotFoundError("Doctor not found");
    if (!doctor.active)
      throw new BusinessRuleError("Inactive doctors cannot create medical records");
    if (input.appointmentId && !appointment) throw new NotFoundError("Appointment not found");
    if (appointment && appointment.patientId !== input.patientId) {
      throw new ConflictError("Appointment does not belong to the selected patient");
    }
    if (appointment && appointment.doctorId !== input.doctorId) {
      throw new ConflictError("Appointment does not belong to the selected doctor");
    }
  }

  private validateTenant(context: ClinicalServiceContext, hospitalId: string): void {
    if (context.hospitalId !== hospitalId) {
      throw new ConflictError("Medical record hospital scope does not match authenticated tenant");
    }
  }

  private validatePagination(page: number, size: number): void {
    if (page < 0) throw new BusinessRuleError("Page number cannot be negative");
    if (size < 1) throw new BusinessRuleError("Page size must be positive");
    if (size > MAX_PAGE_SIZE)
      throw new BusinessRuleError("Page size exceeds maximum allowed limit");
  }

  private validateDateRange(dateFrom?: string, dateTo?: string): void {
    if (dateFrom && dateTo && toDateOnly(dateFrom) > toDateOnly(dateTo)) {
      throw new BusinessRuleError("Start date cannot be after end date");
    }
  }

  private validateRecordDate(recordDate: string): void {
    const parsed = toDateOnly(recordDate);
    const today = toDateOnly(new Date().toISOString().slice(0, 10));
    if (parsed > today) throw new BusinessRuleError("Medical record date cannot be in the future");
  }

  private ensureUnlocked(record: MedicalRecord): void {
    if (record.status === MEDICAL_RECORD_STATUS.LOCKED || record.lockedAt) {
      throw new BusinessRuleError("Locked medical records cannot be modified");
    }
  }

  private validateExpectedVersion(record: MedicalRecord, expectedVersion?: number): void {
    if (expectedVersion !== undefined && record.version !== expectedVersion) {
      throw new ConflictError("Medical record version conflict");
    }
  }

  private validateMeaningfulUpdate(record: MedicalRecord, input: MedicalRecordUpdateCommand): void {
    const hasChange =
      (input.diagnosis !== undefined && input.diagnosis !== record.diagnosis) ||
      (input.treatment !== undefined && input.treatment !== record.treatment) ||
      (input.notes !== undefined && input.notes !== record.notes) ||
      (input.status !== undefined && input.status !== record.status);
    if (!hasChange)
      throw new BusinessRuleError("Medical record update does not contain any changes");
  }
}

export const encounterService = new EncounterService();
export const medicalRecordService = new MedicalRecordService();
