import type { Prisma } from "@prisma/client";
import { runInTransaction, type TransactionClient } from "../../database/transaction";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import { DoctorsRepository } from "../doctors/doctors.repository";
import { HospitalsRepository } from "../hospitals/hospitals.repository";
import {
  PrismaEncounterRepository,
  PrismaMedicalRecordsRepository
} from "../medical-records/medical-records.repository";
import type {
  EncounterRepository,
  MedicalRecordsRepository
} from "../medical-records/medical-records.repository.interface";
import { PatientsRepository } from "../patients/patients.repository";
import {
  PRESCRIPTION_LIMITS,
  PRESCRIPTION_STATUS,
  PRESCRIPTION_STATUS_TRANSITIONS
} from "./prescriptions.constants";
import type {
  PatientPrescriptionListDto,
  PrescriptionItemDto,
  PrescriptionResponseDto
} from "./prescriptions.dto";
import { mapPrescription, mapPrescriptionList } from "./prescriptions.mapper";
import { PrismaPrescriptionsRepository } from "./prescriptions.repository";
import type {
  PrescriptionsRepository,
  PrescriptionWithItems
} from "./prescriptions.repository.interface";
import type { PrescriptionListFilters, PrescriptionStatus } from "./prescriptions.types";

const MAX_PAGE_SIZE = 100;

export interface PrescriptionServiceContext {
  readonly actorUserId: string;
  readonly hospitalId: string;
}

export interface CreatePrescriptionCommand {
  readonly patientId: string;
  readonly doctorId: string;
  readonly encounterId?: string;
  readonly medicalRecordId?: string;
  readonly status?: Extract<PrescriptionStatus, "DRAFT" | "ACTIVE">;
  readonly notes?: string;
  readonly prescribedAt?: string;
  readonly items: readonly PrescriptionItemDto[];
}

export interface UpdatePrescriptionCommand {
  readonly expectedVersion: number;
  readonly status?: Extract<PrescriptionStatus, "DRAFT" | "ACTIVE">;
  readonly notes?: string | null;
  readonly prescribedAt?: string;
  readonly items?: readonly PrescriptionItemDto[];
}

export interface CancelPrescriptionCommand {
  readonly expectedVersion: number;
  readonly cancellationReason: string;
}

interface ReferenceRepositories {
  readonly hospitals: Pick<HospitalsRepository, "findById">;
  readonly patients: Pick<PatientsRepository, "findById">;
  readonly doctors: Pick<DoctorsRepository, "findById">;
  readonly encounters: Pick<EncounterRepository, "findById">;
  readonly medicalRecords: Pick<MedicalRecordsRepository, "findById">;
}

type RepositoryFactory = (client?: TransactionClient) => PrescriptionsRepository;

type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

export class PrescriptionService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = (client?: TransactionClient) =>
      new PrismaPrescriptionsRepository(client),
    private readonly references: ReferenceRepositories = {
      hospitals: new HospitalsRepository(),
      patients: new PatientsRepository(),
      doctors: new DoctorsRepository(),
      encounters: new PrismaEncounterRepository(),
      medicalRecords: new PrismaMedicalRecordsRepository()
    },
    private readonly transactionRunner: TransactionRunner = runInTransaction
  ) {}

  public async createPrescription(
    context: PrescriptionServiceContext,
    input: CreatePrescriptionCommand
  ): Promise<PrescriptionResponseDto> {
    await this.validateCreate(context, input);

    const prescription = await this.transactionRunner(async (client) => {
      const repository = this.repositoryFactory(client);
      const prescriptionNumber = await repository.generatePrescriptionNumber(context.hospitalId);
      return repository.create({
        hospital: { connect: { id: context.hospitalId } },
        patient: { connect: { id: input.patientId } },
        doctor: { connect: { id: input.doctorId } },
        encounter: input.encounterId ? { connect: { id: input.encounterId } } : undefined,
        medicalRecord: input.medicalRecordId
          ? { connect: { id: input.medicalRecordId } }
          : undefined,
        creator: { connect: { id: context.actorUserId } },
        prescriptionNumber,
        status: input.status ?? PRESCRIPTION_STATUS.ACTIVE,
        notes: input.notes,
        prescribedAt: input.prescribedAt ? new Date(input.prescribedAt) : undefined,
        items: { create: input.items.map((item) => this.toItemCreateInput(item)) }
      });
    });

    return mapPrescription(prescription);
  }

  public async getPrescription(
    context: PrescriptionServiceContext,
    id: string
  ): Promise<PrescriptionResponseDto> {
    const prescription = await this.repositoryFactory().findById(context.hospitalId, id);
    if (!prescription) throw new NotFoundError("Prescription not found");
    return mapPrescription(prescription);
  }

  public async getPrescriptionByNumber(
    context: PrescriptionServiceContext,
    prescriptionNumber: string
  ): Promise<PrescriptionResponseDto> {
    const prescription = await this.repositoryFactory().findByPrescriptionNumber(
      context.hospitalId,
      prescriptionNumber
    );
    if (!prescription) throw new NotFoundError("Prescription not found");
    return mapPrescription(prescription);
  }

  public async getPatientPrescriptionHistory(
    context: PrescriptionServiceContext,
    input: Omit<PrescriptionListFilters, "hospitalId"> & { readonly patientId: string }
  ): Promise<PatientPrescriptionListDto> {
    this.validatePagination(input.page, input.size);
    this.validateDateRange(input.dateFrom, input.dateTo);
    const result = await this.repositoryFactory().findByPatient({
      ...input,
      hospitalId: context.hospitalId
    });
    return mapPrescriptionList({ ...result, page: input.page, size: input.size });
  }

  public async listPrescriptions(
    context: PrescriptionServiceContext,
    input: Omit<PrescriptionListFilters, "hospitalId">
  ): Promise<PatientPrescriptionListDto> {
    this.validatePagination(input.page, input.size);
    this.validateDateRange(input.dateFrom, input.dateTo);
    const result = await this.repositoryFactory().list({
      ...input,
      hospitalId: context.hospitalId
    });
    return mapPrescriptionList({ ...result, page: input.page, size: input.size });
  }

  public async updatePrescription(
    context: PrescriptionServiceContext,
    id: string,
    input: UpdatePrescriptionCommand
  ): Promise<PrescriptionResponseDto> {
    const existing = await this.repositoryFactory().findEditable(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Prescription not found or not editable");
    this.ensureExpectedVersion(existing, input.expectedVersion);
    if (input.status) this.assertStatusTransition(existing.status, input.status);
    if (input.items) this.validateItems(input.items);

    try {
      const updated = await this.repositoryFactory().update(
        context.hospitalId,
        id,
        input.expectedVersion,
        this.toUpdateInput(input)
      );
      return mapPrescription(updated);
    } catch (error) {
      if (isPrismaRecordNotFoundError(error)) {
        throw new ConflictError("Prescription version conflict");
      }
      throw error;
    }
  }

  public async cancelPrescription(
    context: PrescriptionServiceContext,
    id: string,
    input: CancelPrescriptionCommand
  ): Promise<PrescriptionResponseDto> {
    if (!context.actorUserId) throw new BusinessRuleError("Cancellation actor is required");
    if (!input.cancellationReason.trim()) {
      throw new BusinessRuleError("Cancellation reason is required");
    }

    const existing = await this.repositoryFactory().findById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Prescription not found");
    if (existing.status === PRESCRIPTION_STATUS.CANCELLED) {
      throw new ConflictError("Prescription is already cancelled");
    }
    this.ensureExpectedVersion(existing, input.expectedVersion);
    this.assertStatusTransition(existing.status, PRESCRIPTION_STATUS.CANCELLED);

    try {
      const cancelled = await this.repositoryFactory().cancel(
        context.hospitalId,
        id,
        input.expectedVersion,
        {
          cancelledAt: new Date(),
          canceller: { connect: { id: context.actorUserId } },
          cancellationReason: input.cancellationReason
        }
      );
      return mapPrescription(cancelled);
    } catch (error) {
      if (isPrismaRecordNotFoundError(error)) {
        throw new ConflictError("Prescription version conflict");
      }
      throw error;
    }
  }

  private async validateCreate(
    context: PrescriptionServiceContext,
    input: CreatePrescriptionCommand
  ): Promise<void> {
    this.validateItems(input.items);

    const [hospital, patient, doctor, encounter, medicalRecord] = await Promise.all([
      this.references.hospitals.findById(context.hospitalId),
      this.references.patients.findById(context.hospitalId, input.patientId),
      this.references.doctors.findById(context.hospitalId, input.doctorId),
      input.encounterId
        ? this.references.encounters.findById(context.hospitalId, input.encounterId)
        : Promise.resolve(null),
      input.medicalRecordId
        ? this.references.medicalRecords.findById(context.hospitalId, input.medicalRecordId)
        : Promise.resolve(null)
    ]);

    if (!hospital) throw new NotFoundError("Hospital not found");
    if (!patient) throw new NotFoundError("Patient not found");
    if (!doctor) throw new NotFoundError("Doctor not found");
    if (!doctor.active) throw new BusinessRuleError("Inactive doctors cannot create prescriptions");
    if (input.encounterId && !encounter) throw new NotFoundError("Encounter not found");
    if (input.medicalRecordId && !medicalRecord)
      throw new NotFoundError("Medical record not found");
  }

  private validateItems(items: readonly PrescriptionItemDto[]): void {
    if (items.length < 1) throw new BusinessRuleError("Prescription requires at least one item");
    if (items.length > PRESCRIPTION_LIMITS.MAX_ITEMS) {
      throw new BusinessRuleError("Prescription item count exceeds maximum allowed limit");
    }

    const lineNumbers = new Set<number>();
    for (const item of items) {
      if (lineNumbers.has(item.lineNumber)) {
        throw new ConflictError("Duplicate prescription item line number");
      }
      lineNumbers.add(item.lineNumber);

      if (!item.medicineName.trim()) throw new BusinessRuleError("Medicine name is required");
      if (item.medicineName.length > PRESCRIPTION_LIMITS.MEDICINE_NAME_MAX_LENGTH) {
        throw new BusinessRuleError("Medicine name exceeds maximum length");
      }
      if (item.quantity !== undefined && item.quantity !== null && item.quantity <= 0) {
        throw new BusinessRuleError("Prescription item quantity must be positive");
      }
      if (
        item.instructions !== undefined &&
        item.instructions !== null &&
        item.instructions.length > PRESCRIPTION_LIMITS.INSTRUCTIONS_MAX_LENGTH
      ) {
        throw new BusinessRuleError("Prescription item instructions exceed maximum length");
      }
    }
  }

  private assertStatusTransition(current: PrescriptionStatus, next: PrescriptionStatus): void {
    if (current === next) return;
    const allowed = PRESCRIPTION_STATUS_TRANSITIONS[current];
    if (!allowed.includes(next as never)) {
      throw new ConflictError("Invalid prescription status transition");
    }
  }

  private ensureExpectedVersion(record: PrescriptionWithItems, expectedVersion: number): void {
    if (record.version !== expectedVersion) {
      throw new ConflictError("Prescription version conflict");
    }
  }

  private validatePagination(page: number, size: number): void {
    if (page < 0) throw new BusinessRuleError("Page number cannot be negative");
    if (size < 1) throw new BusinessRuleError("Page size must be positive");
    if (size > MAX_PAGE_SIZE)
      throw new BusinessRuleError("Page size exceeds maximum allowed limit");
  }

  private validateDateRange(dateFrom?: Date, dateTo?: Date): void {
    if (dateFrom && dateTo && dateFrom > dateTo) {
      throw new BusinessRuleError("Start date cannot be after end date");
    }
  }

  private toItemCreateInput(
    item: PrescriptionItemDto
  ): Prisma.PrescriptionItemCreateWithoutPrescriptionInput {
    return {
      lineNumber: item.lineNumber,
      medicineId: item.medicineId,
      medicineName: item.medicineName,
      dosage: item.dosage,
      frequency: item.frequency,
      duration: item.duration,
      quantity: item.quantity,
      instructions: item.instructions
    };
  }

  private toUpdateInput(input: UpdatePrescriptionCommand): Prisma.PrescriptionUpdateInput {
    return {
      status: input.status,
      notes: input.notes,
      prescribedAt: input.prescribedAt ? new Date(input.prescribedAt) : undefined,
      items: input.items
        ? {
            deleteMany: {},
            create: input.items.map((item) => this.toItemCreateInput(item))
          }
        : undefined
    };
  }
}

function isPrismaRecordNotFoundError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { readonly code?: string }).code === "P2025"
  );
}

export const prescriptionService = new PrescriptionService();
