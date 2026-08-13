import { runInTransaction, type TransactionClient } from "../../database/transaction";
import { ConflictError, NotFoundError } from "../../shared/errors/app-error";
import { createPaginatedDto } from "../../shared/utils/pagination";
import { PatientsRepository } from "../patients/patients.repository";
import {
  patientFinancialAccountAuditService,
  type PatientFinancialAccountAuditService
} from "./patient-financial-accounts.audit";
import { PFA_STATUS } from "./patient-financial-accounts.constants";
import type {
  CreatePatientFinancialAccountDto,
  PaginatedPatientFinancialAccountsDto,
  PatientFinancialAccountResponseDto,
  SearchPatientFinancialAccountsDto,
  UpdatePatientFinancialAccountStatusDto
} from "./patient-financial-accounts.dto";
import { mapPatientFinancialAccount } from "./patient-financial-accounts.mapper";
import { PrismaPatientFinancialAccountsRepository } from "./patient-financial-accounts.repository";
import type { PatientFinancialAccountsRepository } from "./patient-financial-accounts.repository.interface";
import type { PatientFinancialAccountWithPatient } from "./patient-financial-accounts.repository.interface";
import {
  PatientFinancialAccountTransactionOrchestrator,
  type PatientFinancialAccountTransactionRunner
} from "./patient-financial-accounts.transaction";
import type { PatientFinancialAccountServiceContext } from "./patient-financial-accounts.types";
import {
  assertNoDuplicatePatientFinancialAccount,
  assertPatientFinancialAccountActorContext,
  assertPatientFinancialAccountExpectedVersion,
  assertPatientFinancialAccountHospitalContext,
  assertPatientFinancialAccountLifecycleTransition
} from "./patient-financial-accounts.validators";

interface ReferenceRepositories {
  readonly patients: Pick<PatientsRepository, "findById">;
}

type RepositoryFactory = (client?: TransactionClient) => PatientFinancialAccountsRepository;
type ProvisioningOutcome = "created" | "reused";

interface ProvisioningResult {
  readonly account: PatientFinancialAccountWithPatient;
  readonly outcome: ProvisioningOutcome;
}

export class PatientFinancialAccountsService {
  private readonly provisioningTransactionOrchestrator: PatientFinancialAccountTransactionOrchestrator;

  public constructor(
    private readonly repositoryFactory: RepositoryFactory = (client?: TransactionClient) =>
      new PrismaPatientFinancialAccountsRepository(client),
    private readonly references: ReferenceRepositories = {
      patients: new PatientsRepository()
    },
    private readonly transactionRunner: PatientFinancialAccountTransactionRunner = runInTransaction,
    private readonly pfaAuditService: PatientFinancialAccountAuditService = patientFinancialAccountAuditService
  ) {
    this.provisioningTransactionOrchestrator = new PatientFinancialAccountTransactionOrchestrator(
      this.repositoryFactory,
      this.transactionRunner
    );
  }

  public async search(
    context: PatientFinancialAccountServiceContext,
    input: SearchPatientFinancialAccountsDto
  ): Promise<PaginatedPatientFinancialAccountsDto> {
    assertPatientFinancialAccountHospitalContext(context);
    const result = await this.repositoryFactory().search({
      hospitalId: context.hospitalId,
      search: input.search,
      patientId: input.patientId,
      status: input.status,
      page: input.page,
      size: input.size,
      sortBy: input.sortBy,
      sortDirection: input.sortDirection
    });

    return createPaginatedDto(
      result.content.map(mapPatientFinancialAccount),
      input.page,
      input.size,
      result.totalElements
    );
  }

  public async get(
    context: PatientFinancialAccountServiceContext,
    id: string
  ): Promise<PatientFinancialAccountResponseDto> {
    assertPatientFinancialAccountHospitalContext(context);
    const account = await this.repositoryFactory().findById(context.hospitalId, id);
    if (!account) throw new NotFoundError("Patient financial account not found");
    return mapPatientFinancialAccount(account);
  }

  public async getByPatient(
    context: PatientFinancialAccountServiceContext,
    patientId: string
  ): Promise<PatientFinancialAccountResponseDto> {
    assertPatientFinancialAccountHospitalContext(context);
    const account = await this.repositoryFactory().findByPatientId(context.hospitalId, patientId);
    if (!account) throw new NotFoundError("Patient financial account not found");
    return mapPatientFinancialAccount(account);
  }

  public async create(
    context: PatientFinancialAccountServiceContext,
    input: CreatePatientFinancialAccountDto
  ): Promise<PatientFinancialAccountResponseDto> {
    assertPatientFinancialAccountHospitalContext(context);
    assertPatientFinancialAccountActorContext(context);

    const patient = await this.references.patients.findById(context.hospitalId, input.patientId);
    if (!patient) throw new NotFoundError("Patient not found");

    const existing = await this.repositoryFactory().findByPatientId(
      context.hospitalId,
      input.patientId
    );
    if (existing) throw new ConflictError("Patient financial account already exists");

    const account = await this.transactionRunner(async (client) => {
      const repository = this.repositoryFactory(client);
      const pfaNumber = await repository.generatePfaNumber(context.hospitalId);
      return repository.create({
        hospital: { connect: { id: context.hospitalId } },
        patient: { connect: { id: input.patientId } },
        pfaNumber,
        status: PFA_STATUS.ACTIVE,
        createdBy: context.actorUserId,
        updatedBy: context.actorUserId
      });
    });

    return mapPatientFinancialAccount(account);
  }

  public async provisionForPatient(
    context: PatientFinancialAccountServiceContext,
    input: CreatePatientFinancialAccountDto
  ): Promise<PatientFinancialAccountResponseDto> {
    assertPatientFinancialAccountHospitalContext(context);
    assertPatientFinancialAccountActorContext(context);

    const patient = await this.references.patients.findById(context.hospitalId, input.patientId);
    if (!patient) throw new NotFoundError("Patient not found");

    try {
      const result = await this.provisioningTransactionOrchestrator.run((repository) =>
        this.provisionWithRepository(repository, context, input)
      );

      await this.recordProvisioningSuccess(context, input.patientId, result);
      return mapPatientFinancialAccount(result.account);
    } catch (error) {
      await this.recordProvisioningFailure(context, input.patientId, error);
      throw error;
    }
  }

  public async provisionForPatientInTransaction(
    context: PatientFinancialAccountServiceContext,
    input: CreatePatientFinancialAccountDto,
    client: TransactionClient
  ): Promise<PatientFinancialAccountResponseDto> {
    assertPatientFinancialAccountHospitalContext(context);
    assertPatientFinancialAccountActorContext(context);

    try {
      const result = await this.provisionWithRepository(
        this.repositoryFactory(client),
        context,
        input
      );
      await this.recordProvisioningSuccess(context, input.patientId, result);
      return mapPatientFinancialAccount(result.account);
    } catch (error) {
      await this.recordProvisioningFailure(context, input.patientId, error);
      throw error;
    }
  }

  public async updateStatus(
    context: PatientFinancialAccountServiceContext,
    id: string,
    input: UpdatePatientFinancialAccountStatusDto
  ): Promise<PatientFinancialAccountResponseDto> {
    assertPatientFinancialAccountHospitalContext(context);
    assertPatientFinancialAccountActorContext(context);
    const existing = await this.repositoryFactory().findById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Patient financial account not found");
    assertPatientFinancialAccountExpectedVersion(existing, input.expectedVersion);
    assertPatientFinancialAccountLifecycleTransition(existing.status, input.status);

    try {
      const updated = await this.repositoryFactory().updateStatus(
        context.hospitalId,
        id,
        input.expectedVersion,
        {
          status: input.status,
          closedAt: input.status === PFA_STATUS.CLOSED ? new Date() : null,
          updatedBy: context.actorUserId
        }
      );
      return mapPatientFinancialAccount(updated);
    } catch (error) {
      if (isPrismaRecordNotFoundError(error)) throw new ConflictError("PFA version conflict");
      throw error;
    }
  }

  public async softDelete(
    context: PatientFinancialAccountServiceContext,
    id: string,
    expectedVersion: number
  ): Promise<PatientFinancialAccountResponseDto> {
    assertPatientFinancialAccountHospitalContext(context);
    assertPatientFinancialAccountActorContext(context);
    const existing = await this.repositoryFactory().findById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Patient financial account not found");
    assertPatientFinancialAccountExpectedVersion(existing, expectedVersion);

    const activityCount = await this.repositoryFactory().countFinancialActivity(
      context.hospitalId,
      id
    );
    if (activityCount > 0) {
      throw new ConflictError(
        "Patient financial account with financial activity cannot be deleted"
      );
    }

    try {
      const deleted = await this.repositoryFactory().softDelete(
        context.hospitalId,
        id,
        expectedVersion,
        {
          status: PFA_STATUS.CLOSED,
          closedAt: existing.closedAt ?? new Date(),
          deletedAt: new Date(),
          updatedBy: context.actorUserId
        }
      );
      return mapPatientFinancialAccount(deleted);
    } catch (error) {
      if (isPrismaRecordNotFoundError(error)) throw new ConflictError("PFA version conflict");
      throw error;
    }
  }

  private async provisionWithRepository(
    repository: PatientFinancialAccountsRepository,
    context: PatientFinancialAccountServiceContext,
    input: CreatePatientFinancialAccountDto
  ): Promise<ProvisioningResult> {
    const reusable = await repository.findReusableActiveByPatientId(
      context.hospitalId,
      input.patientId
    );
    if (reusable) return { account: reusable, outcome: "reused" };

    const duplicate = await repository.findDuplicateActiveByPatientId(
      context.hospitalId,
      input.patientId
    );
    assertNoDuplicatePatientFinancialAccount(duplicate);

    const pfaNumber = await repository.generatePfaNumber(context.hospitalId);
    const account = await repository.create({
      hospital: { connect: { id: context.hospitalId } },
      patient: { connect: { id: input.patientId } },
      pfaNumber,
      status: PFA_STATUS.ACTIVE,
      createdBy: context.actorUserId,
      updatedBy: context.actorUserId
    });
    return { account, outcome: "created" };
  }

  private async recordProvisioningSuccess(
    context: PatientFinancialAccountServiceContext,
    patientId: string,
    result: ProvisioningResult
  ): Promise<void> {
    const input = {
      patientId,
      pfaId: result.account.id,
      hospitalId: context.hospitalId,
      actorUserId: context.actorUserId,
      requestId: context.requestId,
      correlationId: context.correlationId
    };

    if (result.outcome === "created") {
      await this.pfaAuditService.recordCreated(input);
      return;
    }

    await this.pfaAuditService.recordReused(input);
  }

  private async recordProvisioningFailure(
    context: PatientFinancialAccountServiceContext,
    patientId: string,
    error: unknown
  ): Promise<void> {
    await this.pfaAuditService.recordProvisionFailed({
      patientId,
      hospitalId: context.hospitalId,
      actorUserId: context.actorUserId,
      requestId: context.requestId,
      correlationId: context.correlationId,
      errorCode: errorCode(error),
      errorMessage: errorMessage(error)
    });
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

function errorCode(error: unknown): string | undefined {
  if (typeof error === "object" && error !== null && "code" in error) {
    return String((error as { readonly code?: unknown }).code);
  }
  if (error instanceof Error) return error.name;
  return undefined;
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Unknown PFA provisioning failure";
}

export const patientFinancialAccountsService = new PatientFinancialAccountsService();
