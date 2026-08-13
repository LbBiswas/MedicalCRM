import type { Prisma } from "@prisma/client";
import { runInTransaction, type TransactionClient } from "../../database/transaction";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import { createPaginatedDto } from "../../shared/utils/pagination";
import { DepartmentsRepository } from "../departments/departments.repository";
import { PatientsRepository } from "../patients/patients.repository";
import type { PatientFinancialAccountsRepository } from "./patient-financial-accounts.repository.interface";
import { PrismaPatientFinancialAccountsRepository } from "./patient-financial-accounts.repository";
import { CHARGE_SHEET_STATUS, PATIENT_CHARGE_STATUS } from "./charge-sheets.constants";
import type {
  ChargeSheetResponseDto,
  ChargeSheetVersionDto,
  CreateChargeSheetDto,
  PaginatedChargeSheetsDto,
  SearchChargeSheetsDto,
  UpdateChargeSheetDto
} from "./charge-sheets.dto";
import { mapChargeSheet } from "./charge-sheets.mapper";
import { PrismaChargeSheetsRepository } from "./charge-sheets.repository";
import type {
  ChargeSheetsRepository,
  ChargeSheetWithDetails,
  ServiceVersionWithService
} from "./charge-sheets.repository.interface";
import type { ChargeSheetServiceContext } from "./charge-sheets.types";

interface ReferenceRepositories {
  readonly patients: Pick<PatientsRepository, "findById">;
  readonly departments: Pick<DepartmentsRepository, "findById">;
  readonly pfas: Pick<PatientFinancialAccountsRepository, "findByPatientId">;
}

type RepositoryFactory = (client?: TransactionClient) => ChargeSheetsRepository;
type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

export class ChargeSheetsService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = (client?: TransactionClient) =>
      new PrismaChargeSheetsRepository(client),
    private readonly references: ReferenceRepositories = {
      patients: new PatientsRepository(),
      departments: new DepartmentsRepository(),
      pfas: new PrismaPatientFinancialAccountsRepository()
    },
    private readonly transactionRunner: TransactionRunner = runInTransaction
  ) {}

  public async search(
    context: ChargeSheetServiceContext,
    input: SearchChargeSheetsDto
  ): Promise<PaginatedChargeSheetsDto> {
    this.ensureHospitalContext(context);
    const result = await this.repositoryFactory().search({
      hospitalId: context.hospitalId,
      search: input.search,
      patientId: input.patientId,
      sourceModule: input.sourceModule,
      status: input.status,
      page: input.page,
      size: input.size,
      sortBy: input.sortBy,
      sortDirection: input.sortDirection
    });
    return createPaginatedDto(
      result.content.map(mapChargeSheet),
      input.page,
      input.size,
      result.totalElements
    );
  }

  public async get(
    context: ChargeSheetServiceContext,
    id: string
  ): Promise<ChargeSheetResponseDto> {
    this.ensureHospitalContext(context);
    const chargeSheet = await this.repositoryFactory().findById(context.hospitalId, id);
    if (!chargeSheet) throw new NotFoundError("Charge sheet not found");
    return mapChargeSheet(chargeSheet);
  }

  public async create(
    context: ChargeSheetServiceContext,
    input: CreateChargeSheetDto
  ): Promise<ChargeSheetResponseDto> {
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    await this.validatePatientAndPfa(context.hospitalId, input.patientId);
    if (input.sourceDepartmentId) {
      await this.validateDepartment(context.hospitalId, input.sourceDepartmentId);
    }
    this.ensureNoDuplicateItems(input.items.map((item) => item.serviceVersionId));
    const serviceVersions = await this.loadServiceVersions(
      context.hospitalId,
      input.items.map((item) => item.serviceVersionId)
    );

    const chargeSheet = await this.transactionRunner(async (client) => {
      const repository = this.repositoryFactory(client);
      const chargeSheetNumber = await repository.generateChargeSheetNumber(context.hospitalId);
      const charges = await this.buildChargeCreates(context, repository, input, serviceVersions);
      return repository.create({
        hospital: { connect: { id: context.hospitalId } },
        patient: { connect: { id: input.patientId } },
        sourceDepartment: input.sourceDepartmentId
          ? { connect: { id: input.sourceDepartmentId } }
          : undefined,
        chargeSheetNumber,
        sourceModule: input.sourceModule,
        sourceReference: input.sourceReference,
        status: CHARGE_SHEET_STATUS.DRAFT,
        createdBy: context.actorUserId,
        updatedBy: context.actorUserId,
        charges: { create: charges }
      });
    });

    return mapChargeSheet(chargeSheet);
  }

  public async update(
    context: ChargeSheetServiceContext,
    id: string,
    input: UpdateChargeSheetDto
  ): Promise<ChargeSheetResponseDto> {
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    const existing = await this.requireExisting(context.hospitalId, id);
    this.ensureExpectedVersion(existing, input.expectedVersion);
    if (existing.status !== CHARGE_SHEET_STATUS.DRAFT) {
      throw new ConflictError("Only draft charge sheets can be updated");
    }
    if (input.sourceDepartmentId) {
      await this.validateDepartment(context.hospitalId, input.sourceDepartmentId);
    }
    this.ensureNoDuplicateItems(input.items.map((item) => item.serviceVersionId));
    const serviceVersions = await this.loadServiceVersions(
      context.hospitalId,
      input.items.map((item) => item.serviceVersionId)
    );

    try {
      const updated = await this.transactionRunner(async (client) => {
        const repository = this.repositoryFactory(client);
        const charges = await this.buildChargeCreates(
          context,
          repository,
          {
            patientId: existing.patientId,
            sourceModule: existing.sourceModule,
            sourceReference: input.sourceReference ?? undefined,
            items: input.items
          },
          serviceVersions
        );
        return repository.updateDraft(context.hospitalId, id, input.expectedVersion, {
          sourceDepartment: input.sourceDepartmentId
            ? { connect: { id: input.sourceDepartmentId } }
            : input.sourceDepartmentId === null
              ? { disconnect: true }
              : undefined,
          sourceReference: input.sourceReference,
          updatedBy: context.actorUserId,
          charges: {
            deleteMany: {},
            create: charges
          }
        });
      });
      return mapChargeSheet(updated);
    } catch (error) {
      if (isPrismaRecordNotFoundError(error))
        throw new ConflictError("Charge sheet version conflict");
      throw error;
    }
  }

  public submit(
    context: ChargeSheetServiceContext,
    id: string,
    input: ChargeSheetVersionDto
  ): Promise<ChargeSheetResponseDto> {
    return this.transition(context, id, input.expectedVersion, CHARGE_SHEET_STATUS.SUBMITTED);
  }

  public verify(
    context: ChargeSheetServiceContext,
    id: string,
    input: ChargeSheetVersionDto
  ): Promise<ChargeSheetResponseDto> {
    return this.transition(context, id, input.expectedVersion, CHARGE_SHEET_STATUS.VERIFIED);
  }

  public post(
    context: ChargeSheetServiceContext,
    id: string,
    input: ChargeSheetVersionDto
  ): Promise<ChargeSheetResponseDto> {
    return this.transition(context, id, input.expectedVersion, CHARGE_SHEET_STATUS.POSTED);
  }

  public async softDelete(
    context: ChargeSheetServiceContext,
    id: string,
    input: ChargeSheetVersionDto
  ): Promise<ChargeSheetResponseDto> {
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    const existing = await this.requireExisting(context.hospitalId, id);
    this.ensureExpectedVersion(existing, input.expectedVersion);
    if (
      existing.status !== CHARGE_SHEET_STATUS.DRAFT &&
      existing.status !== CHARGE_SHEET_STATUS.SUBMITTED
    ) {
      throw new ConflictError("Only draft or submitted charge sheets can be deleted");
    }
    const invoiceLines = await this.repositoryFactory().countInvoiceLines(context.hospitalId, id);
    if (invoiceLines > 0)
      throw new ConflictError("Charge sheet with invoice activity cannot be deleted");

    try {
      const deleted = await this.repositoryFactory().softDelete(
        context.hospitalId,
        id,
        input.expectedVersion,
        {
          status: CHARGE_SHEET_STATUS.CANCELLED,
          cancelledBy: context.actorUserId,
          cancelledAt: new Date(),
          deletedAt: new Date(),
          updatedBy: context.actorUserId,
          charges: {
            updateMany: {
              where: {},
              data: {
                status: PATIENT_CHARGE_STATUS.CANCELLED,
                cancellationReason: "Charge sheet deleted",
                updatedBy: context.actorUserId
              }
            }
          }
        }
      );
      return mapChargeSheet(deleted);
    } catch (error) {
      if (isPrismaRecordNotFoundError(error))
        throw new ConflictError("Charge sheet version conflict");
      throw error;
    }
  }

  private async transition(
    context: ChargeSheetServiceContext,
    id: string,
    expectedVersion: number,
    nextStatus: ChargeSheetWithDetails["status"]
  ): Promise<ChargeSheetResponseDto> {
    this.ensureHospitalContext(context);
    this.ensureActorContext(context);
    const existing = await this.requireExisting(context.hospitalId, id);
    this.ensureExpectedVersion(existing, expectedVersion);
    this.assertTransition(existing, nextStatus);
    if (existing.charges.length === 0)
      throw new BusinessRuleError("Charge sheet must contain at least one charge");

    try {
      const updated = await this.repositoryFactory().updateStatus(
        context.hospitalId,
        id,
        expectedVersion,
        {
          status: nextStatus,
          verifiedBy:
            nextStatus === CHARGE_SHEET_STATUS.VERIFIED ? context.actorUserId : existing.verifiedBy,
          verifiedAt:
            nextStatus === CHARGE_SHEET_STATUS.VERIFIED ? new Date() : existing.verifiedAt,
          updatedBy: context.actorUserId,
          charges: {
            updateMany: {
              where: {},
              data: { status: mapChargeStatus(nextStatus), updatedBy: context.actorUserId }
            }
          }
        }
      );
      return mapChargeSheet(updated);
    } catch (error) {
      if (isPrismaRecordNotFoundError(error))
        throw new ConflictError("Charge sheet version conflict");
      throw error;
    }
  }

  private async requireExisting(hospitalId: string, id: string): Promise<ChargeSheetWithDetails> {
    const chargeSheet = await this.repositoryFactory().findById(hospitalId, id);
    if (!chargeSheet) throw new NotFoundError("Charge sheet not found");
    return chargeSheet;
  }

  private async validatePatientAndPfa(hospitalId: string, patientId: string): Promise<void> {
    const patient = await this.references.patients.findById(hospitalId, patientId);
    if (!patient) throw new NotFoundError("Patient not found");
    const pfa = await this.references.pfas.findByPatientId(hospitalId, patientId);
    if (!pfa || pfa.status !== "ACTIVE") {
      throw new BusinessRuleError("Active patient financial account is required");
    }
  }

  private async validateDepartment(hospitalId: string, departmentId: string): Promise<void> {
    const department = await this.references.departments.findById(hospitalId, departmentId);
    if (!department) throw new NotFoundError("Department not found");
  }

  private async loadServiceVersions(
    hospitalId: string,
    ids: readonly string[]
  ): Promise<Map<string, ServiceVersionWithService>> {
    const versions = await this.repositoryFactory().findServiceVersions(hospitalId, ids);
    if (versions.length !== new Set(ids).size) {
      throw new NotFoundError("One or more billing service versions were not found");
    }
    return new Map(versions.map((version) => [version.id, version]));
  }

  private ensureNoDuplicateItems(serviceVersionIds: readonly string[]): void {
    if (new Set(serviceVersionIds).size !== serviceVersionIds.length) {
      throw new ConflictError("Duplicate charge items are not allowed");
    }
  }

  private async buildChargeCreates(
    context: ChargeSheetServiceContext,
    repository: ChargeSheetsRepository,
    input: CreateChargeSheetDto,
    serviceVersions: ReadonlyMap<string, ServiceVersionWithService>
  ): Promise<Prisma.PatientChargeCreateWithoutChargeSheetInput[]> {
    return Promise.all(
      input.items.map(async (item) => {
        const serviceVersion = serviceVersions.get(item.serviceVersionId);
        if (!serviceVersion) throw new NotFoundError("Billing service version not found");
        const quantity = item.quantity;
        const amount = roundMoney(Number(serviceVersion.price) * quantity);
        return {
          hospital: { connect: { id: context.hospitalId } },
          patient: { connect: { id: input.patientId } },
          serviceVersion: { connect: { id: serviceVersion.id } },
          chargeNumber: await repository.generatePatientChargeNumber(context.hospitalId),
          sourceModule: input.sourceModule,
          sourceReference: item.sourceReference ?? input.sourceReference,
          serviceSnapshot: buildServiceSnapshot(serviceVersion),
          quantity,
          amount,
          status: PATIENT_CHARGE_STATUS.DRAFT,
          createdBy: context.actorUserId,
          updatedBy: context.actorUserId
        };
      })
    );
  }

  private ensureHospitalContext(context: ChargeSheetServiceContext): void {
    if (!context.hospitalId) throw new BusinessRuleError("Hospital context is required");
  }

  private ensureActorContext(context: ChargeSheetServiceContext): void {
    if (!context.actorUserId) throw new BusinessRuleError("Actor context is required");
  }

  private ensureExpectedVersion(
    chargeSheet: ChargeSheetWithDetails,
    expectedVersion: number
  ): void {
    if (chargeSheet.version !== expectedVersion)
      throw new ConflictError("Charge sheet version conflict");
  }

  private assertTransition(
    chargeSheet: ChargeSheetWithDetails,
    nextStatus: ChargeSheetWithDetails["status"]
  ): void {
    const allowed: Record<
      ChargeSheetWithDetails["status"],
      readonly ChargeSheetWithDetails["status"][]
    > = {
      DRAFT: [CHARGE_SHEET_STATUS.SUBMITTED, CHARGE_SHEET_STATUS.CANCELLED],
      SUBMITTED: [CHARGE_SHEET_STATUS.VERIFIED, CHARGE_SHEET_STATUS.CANCELLED],
      VERIFIED: [CHARGE_SHEET_STATUS.POSTED],
      POSTED: [CHARGE_SHEET_STATUS.ARCHIVED],
      CANCELLED: [],
      ARCHIVED: []
    };
    if (!allowed[chargeSheet.status].includes(nextStatus)) {
      throw new ConflictError("Invalid charge sheet status transition");
    }
  }
}

function mapChargeStatus(
  status: ChargeSheetWithDetails["status"]
): Prisma.PatientChargeUpdateManyMutationInput["status"] {
  if (status === CHARGE_SHEET_STATUS.SUBMITTED) return PATIENT_CHARGE_STATUS.SUBMITTED;
  if (status === CHARGE_SHEET_STATUS.VERIFIED) return PATIENT_CHARGE_STATUS.VERIFIED;
  if (status === CHARGE_SHEET_STATUS.POSTED) return PATIENT_CHARGE_STATUS.POSTED;
  return undefined;
}

function buildServiceSnapshot(serviceVersion: ServiceVersionWithService): Prisma.InputJsonObject {
  return {
    serviceId: serviceVersion.service.id,
    serviceVersionId: serviceVersion.id,
    serviceCode: serviceVersion.service.serviceCode,
    serviceName: serviceVersion.service.serviceName,
    category: serviceVersion.service.category,
    versionNumber: serviceVersion.versionNumber,
    unit: serviceVersion.unit,
    price: Number(serviceVersion.price),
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

function isPrismaRecordNotFoundError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { readonly code?: string }).code === "P2025"
  );
}

export const chargeSheetsService = new ChargeSheetsService();
