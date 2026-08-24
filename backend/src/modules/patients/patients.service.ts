import type { Prisma } from "@prisma/client";
import type { Request } from "express";
import { runInTransaction, type TransactionClient } from "../../database/transaction";
import { ConflictError, NotFoundError } from "../../shared/errors/app-error";
import { auditService } from "../audit/audit.service";
import {
  patientFinancialAccountAuditService,
  type PatientFinancialAccountAuditService
} from "../billing/patient-financial-accounts.audit";
import {
  patientFinancialAccountsService,
  type PatientFinancialAccountsService
} from "../billing/patient-financial-accounts.service";
import { mapPatientWithDocuments } from "./patients.mapper";
import { PatientsRepository } from "./patients.repository";
import type {
  PatientDocumentInput,
  PatientPayloadInput,
  PatientRegisterInput,
  PatientSearchInput,
  PatientUpdateInput
} from "./patients.validators";

const PATIENT_ID_PREFIX = "PAT";

type PatientsRepositoryFactory = (client?: TransactionClient) => PatientsRepository;
type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

function parseSort(sort: readonly string[]): Prisma.PatientOrderByWithRelationInput {
  const [field = "createdAt", direction = "desc"] = (sort[0] ?? "createdAt,desc").split(",");
  const sortDirection = direction.toLowerCase() === "asc" ? "asc" : "desc";
  const allowedFields: Record<string, keyof Prisma.PatientOrderByWithRelationInput> = {
    createdAt: "createdAt",
    updatedAt: "updatedAt",
    firstName: "firstName",
    lastName: "lastName",
    patientId: "patientId"
  };
  const orderField = allowedFields[field] ?? "createdAt";
  return { [orderField]: sortDirection };
}

function patientYear(): string {
  return new Date().getUTCFullYear().toString();
}

function nextPatientId(previous?: string): string {
  const year = patientYear();
  const previousSequence =
    previous?.startsWith(`${PATIENT_ID_PREFIX}${year}`) === true
      ? Number.parseInt(previous.slice(-4), 10)
      : 0;
  const sequence = Number.isFinite(previousSequence) ? previousSequence + 1 : 1;
  return `${PATIENT_ID_PREFIX}${year}${sequence.toString().padStart(4, "0")}`;
}

function documentData(
  hospitalId: string,
  documents: readonly PatientDocumentInput[]
): Prisma.PatientDocumentCreateManyPatientInput[] {
  return documents.map((document) => ({
    documentTypeCode: document.documentTypeCode,
    documentNumber: document.documentNumber,
    isVerified: document.isVerified,
    verifiedBy: document.verifiedBy,
    verifiedAt: document.verifiedAt ? new Date(document.verifiedAt) : undefined,
    fileId: document.fileId,
    hospitalId
  }));
}

export class PatientsService {
  public constructor(
    private readonly patientsRepository = new PatientsRepository(),
    private readonly pfaService: PatientFinancialAccountsService = patientFinancialAccountsService,
    private readonly transactionRunner: TransactionRunner = runInTransaction,
    private readonly patientsRepositoryFactory: PatientsRepositoryFactory = (
      client?: TransactionClient
    ) => (client ? new PatientsRepository(client) : patientsRepository),
    private readonly pfaAuditService: PatientFinancialAccountAuditService = patientFinancialAccountAuditService
  ) {}

  public async search(input: PatientSearchInput) {
    const result = await this.patientsRepository.search({
      hospitalId: input.hospitalId,
      search: input.search,
      genderCode: input.genderCode,
      status: input.status,
      skip: input.page * input.size,
      take: input.size,
      orderBy: parseSort(input.sort)
    });
    return {
      content: result.content.map(mapPatientWithDocuments),
      page: input.page,
      pageNumber: input.page,
      size: input.size,
      pageSize: input.size,
      totalElements: result.totalElements,
      totalPages: Math.ceil(result.totalElements / input.size),
      first: input.page === 0,
      last: (input.page + 1) * input.size >= result.totalElements,
      hasNext: (input.page + 1) * input.size < result.totalElements,
      hasPrevious: input.page > 0
    };
  }

  public async get(request: Request, id: string) {
    const patient = await this.patientsRepository.findById(request.context.hospital?.id ?? "", id);
    if (!patient) throw new NotFoundError("Patient not found");
    await auditService.record(request, "patients.read", "patient", id);
    return mapPatientWithDocuments(patient);
  }

  public async register(request: Request, input: PatientRegisterInput) {
    const hospitalId = request.context.hospital?.id ?? input.patientPayload.hospitalId;
    const payload = input.patientPayload;
    this.ensureDocumentsValidForHospital(hospitalId, input.patientDocumentPayload);
    await this.ensureNoDuplicate(payload, hospitalId);
    await this.ensureNoDocumentConflict(hospitalId, input.patientDocumentPayload);

    const currentPatientIdPrefix = `${PATIENT_ID_PREFIX}${patientYear()}`;
    const lastPatient = payload.patientId
      ? undefined
      : await this.patientsRepository.findLastPatientId(hospitalId, currentPatientIdPrefix);
    const patientId = payload.patientId ?? nextPatientId(lastPatient?.patientId);

    let attemptedPatientUuid: string | undefined;
    let provisionedPfaId: string | undefined;
    try {
      const patient = await this.transactionRunner(async (client) => {
        const repository = this.patientsRepositoryFactory(client);
        const createdPatient = await repository.createWithDocuments({
          patient: {
            hospital: { connect: { id: hospitalId } },
            patientId,
            firstName: payload.firstName,
            lastName: payload.lastName,
            email: payload.email,
            phone: payload.phone,
            dateOfBirth: payload.dateOfBirth,
            genderCode: payload.genderCode,
            address: payload.address,
            emergencyContact: payload.emergencyContact,
            emergencyPhone: payload.emergencyPhone,
            bloodTypeCode: payload.bloodTypeCode,
            allergies: payload.allergies,
            medicalHistory: payload.medicalHistory,
            status: payload.status,
            creator: request.context.user?.id
              ? { connect: { id: request.context.user.id } }
              : undefined,
            updater: request.context.user?.id
              ? { connect: { id: request.context.user.id } }
              : undefined
          },
          documents: documentData(hospitalId, input.patientDocumentPayload)
        });
        attemptedPatientUuid = createdPatient.id;

        const pfa = await this.pfaService.provisionForPatientInTransaction(
          {
            actorUserId: request.context.user?.id ?? "",
            hospitalId,
            requestId: request.context.requestId,
            correlationId: request.context.correlationId
          },
          { patientId: createdPatient.id },
          client
        );
        provisionedPfaId = pfa.id;

        return createdPatient;
      });

      if (provisionedPfaId) {
        await this.pfaAuditService.recordRegistrationSuccess({
          patientId: patient.id,
          pfaId: provisionedPfaId,
          hospitalId,
          actorUserId: request.context.user?.id,
          requestId: request.context.requestId,
          correlationId: request.context.correlationId
        });
      }

      await auditService.record(request, "patients.create", "patient", patient.id);
      return mapPatientWithDocuments(patient);
    } catch (error) {
      if (attemptedPatientUuid) {
        await this.pfaAuditService.recordRegistrationFailed({
          patientId: attemptedPatientUuid,
          hospitalId,
          actorUserId: request.context.user?.id,
          requestId: request.context.requestId,
          correlationId: request.context.correlationId,
          errorCode: errorCode(error),
          errorMessage: errorMessage(error)
        });
      }
      throw error;
    }
  }

  public async update(request: Request, id: string, input: PatientUpdateInput) {
    const hospitalId = request.context.hospital?.id ?? "";
    const existing = await this.patientsRepository.findById(hospitalId, id);
    if (!existing) throw new NotFoundError("Patient not found");
    if (input.patientDocumentPayload) {
      this.ensureDocumentsValidForHospital(hospitalId, input.patientDocumentPayload);
      await this.ensureNoDocumentConflict(hospitalId, input.patientDocumentPayload, id);
    }

    if (
      input.patientPayload.firstName ||
      input.patientPayload.lastName ||
      input.patientPayload.phone ||
      input.patientPayload.dateOfBirth
    ) {
      await this.ensureNoDuplicate(
        {
          firstName: input.patientPayload.firstName ?? existing.firstName,
          lastName: input.patientPayload.lastName ?? existing.lastName,
          phone: input.patientPayload.phone ?? existing.phone,
          dateOfBirth: input.patientPayload.dateOfBirth ?? existing.dateOfBirth
        },
        hospitalId,
        id
      );
    }

    const patient = await this.patientsRepository.updateWithDocuments({
      hospitalId,
      id,
      patient: {
        patientId: input.patientPayload.patientId,
        firstName: input.patientPayload.firstName,
        lastName: input.patientPayload.lastName,
        email: input.patientPayload.email,
        phone: input.patientPayload.phone,
        dateOfBirth: input.patientPayload.dateOfBirth,
        genderCode: input.patientPayload.genderCode,
        address: input.patientPayload.address,
        emergencyContact: input.patientPayload.emergencyContact,
        emergencyPhone: input.patientPayload.emergencyPhone,
        bloodTypeCode: input.patientPayload.bloodTypeCode,
        allergies: input.patientPayload.allergies,
        medicalHistory: input.patientPayload.medicalHistory,
        status: input.patientPayload.status,
        updater: request.context.user?.id ? { connect: { id: request.context.user.id } } : undefined
      },
      documents: input.patientDocumentPayload
        ? documentData(hospitalId, input.patientDocumentPayload)
        : undefined
    });
    await auditService.record(request, "patients.update", "patient", id);
    return mapPatientWithDocuments(patient);
  }

  public async softDelete(request: Request, id: string): Promise<void> {
    const hospitalId = request.context.hospital?.id ?? "";
    const patient = await this.patientsRepository.findById(hospitalId, id);
    if (!patient) throw new NotFoundError("Patient not found");
    await this.patientsRepository.softDelete(id, request.context.user?.id);
    await auditService.record(request, "patients.delete", "patient", id);
  }

  private ensureDocumentsValidForHospital(
    hospitalId: string,
    documents: readonly PatientDocumentInput[]
  ): void {
    const mismatchedDocument = documents.find(
      (document) => document.hospitalId !== undefined && document.hospitalId !== hospitalId
    );
    if (mismatchedDocument) {
      throw new ConflictError("Patient documents must belong to the selected hospital");
    }
  }

  private async ensureNoDocumentConflict(
    hospitalId: string,
    documents: readonly PatientDocumentInput[],
    excludePatientId?: string
  ): Promise<void> {
    const conflict = await this.patientsRepository.findDocumentConflict({
      hospitalId,
      documents,
      excludePatientId
    });
    if (conflict) {
      throw new ConflictError(
        `Duplicate ${conflict.documentTypeCode} document ${conflict.documentNumber}`
      );
    }
  }

  private async ensureNoDuplicate(
    payload: Pick<PatientPayloadInput, "firstName" | "lastName" | "phone" | "dateOfBirth">,
    hospitalId: string,
    excludeId?: string
  ): Promise<void> {
    const duplicate = await this.patientsRepository.findDuplicateCandidate({
      hospitalId,
      firstName: payload.firstName,
      lastName: payload.lastName,
      phone: payload.phone,
      dateOfBirth: payload.dateOfBirth,
      excludeId
    });
    if (duplicate) {
      throw new ConflictError(`Likely duplicate patient ${duplicate.patientId}`);
    }
  }
}

function errorCode(error: unknown): string | undefined {
  if (typeof error === "object" && error !== null && "code" in error) {
    return String((error as { readonly code?: unknown }).code);
  }
  if (error instanceof Error) return error.name;
  return undefined;
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Unknown registration PFA provisioning failure";
}

export const patientsService = new PatientsService();
