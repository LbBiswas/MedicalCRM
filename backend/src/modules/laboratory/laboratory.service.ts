import type { Prisma } from "@prisma/client";
import type { TransactionClient } from "../../database/transaction";
import { runInTransaction } from "../../database/transaction";
import { BusinessIdentifierResolver } from "../../shared/business-identifier";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import { NUMBER_SEQUENCE_ENTITIES } from "../../shared/number-generator/number-generator.constants";
import { NumberGeneratorService } from "../../shared/number-generator/number-generator.service";
import { DepartmentsRepository } from "../departments/departments.repository";
import { DoctorsRepository } from "../doctors/doctors.repository";
import { PrismaEncounterRepository } from "../medical-records/medical-records.repository";
import type { EncounterRepository } from "../medical-records/medical-records.repository.interface";
import { PatientsRepository } from "../patients/patients.repository";
import {
  laboratoryChargeAutomationService,
  type LaboratoryChargeAutomationService
} from "./laboratory-charge.service";
import {
  laboratoryBillingMappingService,
  type LaboratoryBillingMappingService
} from "./laboratory-billing-mapping.service";
import {
  LAB_ORDER_CANCELLABLE_STATUSES,
  LAB_ORDER_ITEM_STATUS,
  LAB_ORDER_ITEM_STATUS_TRANSITIONS,
  LAB_ORDER_STATUS,
  LAB_ORDER_STATUS_TRANSITIONS,
  LAB_PRIORITY
} from "./laboratory.constants";
import {
  mapLabOrder,
  mapLabOrderItem,
  mapLabResult,
  mapLabTest,
  mapPatientLabHistory,
  mapPaginated
} from "./laboratory.mapper";
import { PrismaLaboratoryRepository } from "./laboratory.repository";
import type { LaboratoryRepository } from "./laboratory.repository.interface";
import type {
  CreateLabOrderDto,
  CreateLabTestDto,
  EnterLabResultDto,
  LabOrderItemResponseDto,
  LabOrderResponseDto,
  LabResultResponseDto,
  LabTestResponseDto,
  PaginatedResponseDto,
  PatientLabHistoryResponseDto,
  UpdateLabOrderItemStatusDto,
  UpdateLabOrderStatusDto,
  UpdateLabResultDto,
  UpdateLabTestDto,
  VerifyLabResultDto
} from "./laboratory.dto";
import type {
  LabOrderSearchFilters,
  LabTestSearchFilters,
  LaboratoryServiceContext,
  PatientLabHistoryFilters
} from "./laboratory.types";

const LAB_ORDER_PREFIX = "LAB";

type RepositoryFactory = (client?: TransactionClient) => LaboratoryRepository;
type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

interface LaboratoryReferenceRepositories {
  readonly departments: Pick<DepartmentsRepository, "findById">;
  readonly patients: Pick<PatientsRepository, "findById">;
  readonly doctors: Pick<DoctorsRepository, "findById">;
  readonly encounters: Pick<EncounterRepository, "findById">;
}

export class LaboratoryService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = (client?: TransactionClient) =>
      new PrismaLaboratoryRepository(client),
    private readonly numberGenerator: Pick<
      NumberGeneratorService,
      "generate"
    > = new NumberGeneratorService(),
    private readonly references: LaboratoryReferenceRepositories = {
      departments: new DepartmentsRepository(),
      patients: new PatientsRepository(),
      doctors: new DoctorsRepository(),
      encounters: new PrismaEncounterRepository()
    },
    private readonly transactionRunner: TransactionRunner = runInTransaction,
    private readonly laboratoryChargeAutomation: Pick<
      LaboratoryChargeAutomationService,
      "provisionForSampleReceivedItem"
    > = laboratoryChargeAutomationService,
    private readonly laboratoryBillingMapping: Pick<
      LaboratoryBillingMappingService,
      "getMapping"
    > = laboratoryBillingMappingService,
    private readonly identifierResolver: Pick<
      BusinessIdentifierResolver,
      "resolvePatientId"
    > = new BusinessIdentifierResolver()
  ) {}

  public async searchLabTests(
    context: LaboratoryServiceContext,
    input: Omit<LabTestSearchFilters, "hospitalId">
  ): Promise<PaginatedResponseDto<LabTestResponseDto>> {
    const result = await this.repositoryFactory().searchLabTests({
      ...input,
      hospitalId: context.hospitalId
    });
    return mapPaginated({ ...result, page: input.page, size: input.size }, mapLabTest);
  }

  public async getLabTest(
    context: LaboratoryServiceContext,
    id: string
  ): Promise<LabTestResponseDto> {
    const labTest = await this.repositoryFactory().findLabTestById(context.hospitalId, id);
    if (!labTest) throw new NotFoundError("Lab test not found");
    return mapLabTest(labTest);
  }

  public async getLabTestByCode(
    context: LaboratoryServiceContext,
    testCode: string
  ): Promise<LabTestResponseDto> {
    const labTest = await this.repositoryFactory().findLabTestByCode(context.hospitalId, testCode);
    if (!labTest) throw new NotFoundError("Lab test not found");
    return mapLabTest(labTest);
  }

  public async createLabTest(
    context: LaboratoryServiceContext,
    input: CreateLabTestDto
  ): Promise<LabTestResponseDto> {
    await this.ensureDepartmentBelongsToHospital(context.hospitalId, input.departmentId);
    await this.ensureUniqueLabTestCode(context.hospitalId, input.testCode);

    try {
      const labTest = await this.repositoryFactory().createLabTest({
        hospital: { connect: { id: context.hospitalId } },
        testCode: input.testCode,
        name: input.name,
        categoryCode: input.categoryCode,
        description: input.description,
        price: input.price,
        durationMinutes: input.durationMinutes,
        preparation: input.preparation,
        department: input.departmentId ? { connect: { id: input.departmentId } } : undefined,
        active: input.active ?? true,
        creator: { connect: { id: context.actorUserId } }
      });
      return mapLabTest(labTest);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async updateLabTest(
    context: LaboratoryServiceContext,
    id: string,
    input: UpdateLabTestDto
  ): Promise<LabTestResponseDto> {
    const existing = await this.repositoryFactory().findLabTestById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Lab test not found");
    this.ensureExpectedVersion(existing.version, input.expectedVersion);
    await this.ensureDepartmentBelongsToHospital(
      context.hospitalId,
      input.departmentId ?? undefined
    );
    if (input.testCode && input.testCode !== existing.testCode) {
      await this.ensureUniqueLabTestCode(context.hospitalId, input.testCode, id);
    }

    try {
      const labTest = await this.repositoryFactory().updateLabTest(
        context.hospitalId,
        id,
        input.expectedVersion,
        this.toLabTestUpdateInput(context.actorUserId, input)
      );
      return mapLabTest(labTest);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async activateLabTest(
    context: LaboratoryServiceContext,
    id: string,
    expectedVersion: number
  ): Promise<LabTestResponseDto> {
    const existing = await this.repositoryFactory().findLabTestById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Lab test not found");
    this.ensureExpectedVersion(existing.version, expectedVersion);
    if (existing.active) throw new BusinessRuleError("Lab test is already active");

    try {
      const labTest = await this.repositoryFactory().updateLabTest(
        context.hospitalId,
        id,
        expectedVersion,
        {
          active: true,
          updater: { connect: { id: context.actorUserId } }
        }
      );
      return mapLabTest(labTest);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async deactivateLabTest(
    context: LaboratoryServiceContext,
    id: string,
    expectedVersion: number
  ): Promise<LabTestResponseDto> {
    const existing = await this.repositoryFactory().findLabTestById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Lab test not found");
    this.ensureExpectedVersion(existing.version, expectedVersion);
    if (!existing.active) throw new BusinessRuleError("Lab test is already inactive");

    try {
      const labTest = await this.repositoryFactory().updateLabTest(
        context.hospitalId,
        id,
        expectedVersion,
        {
          active: false,
          updater: { connect: { id: context.actorUserId } }
        }
      );
      return mapLabTest(labTest);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async searchLabOrders(
    context: LaboratoryServiceContext,
    input: Omit<LabOrderSearchFilters, "hospitalId">
  ): Promise<PaginatedResponseDto<LabOrderResponseDto>> {
    const result = await this.repositoryFactory().searchLabOrders({
      ...input,
      hospitalId: context.hospitalId
    });
    return mapPaginated({ ...result, page: input.page, size: input.size }, mapLabOrder);
  }

  public async getLabOrder(
    context: LaboratoryServiceContext,
    id: string
  ): Promise<LabOrderResponseDto> {
    const labOrder = await this.repositoryFactory().findLabOrderById(context.hospitalId, id);
    if (!labOrder) throw new NotFoundError("Lab order not found");
    return mapLabOrder(labOrder);
  }

  public async getLabOrderByNumber(
    context: LaboratoryServiceContext,
    orderNumber: string
  ): Promise<LabOrderResponseDto> {
    const labOrder = await this.repositoryFactory().findLabOrderByNumber(
      context.hospitalId,
      orderNumber
    );
    if (!labOrder) throw new NotFoundError("Lab order not found");
    return mapLabOrder(labOrder);
  }

  public async createLabOrder(
    context: LaboratoryServiceContext,
    input: CreateLabOrderDto
  ): Promise<LabOrderResponseDto> {
    await this.validateCreateLabOrder(context, input);
    const tests = await this.repositoryFactory().findLabTestsByIds(
      context.hospitalId,
      input.items.map((item) => item.labTestId)
    );
    this.ensureAllTestsActive(input.items, tests);
    const testsById = new Map(tests.map((test) => [test.id, test]));
    const priceSnapshotsByTestId = await this.resolveLabOrderPriceSnapshots(context, tests);

    try {
      const labOrder = await this.transactionRunner(async (client) => {
        const repository = this.repositoryFactory(client);
        const orderNumber = await this.numberGenerator.generate(
          context.hospitalId,
          NUMBER_SEQUENCE_ENTITIES.LAB_ORDER,
          LAB_ORDER_PREFIX,
          { client }
        );
        return repository.createLabOrder({
          hospital: { connect: { id: context.hospitalId } },
          patient: { connect: { id: input.patientId } },
          doctor: input.doctorId ? { connect: { id: input.doctorId } } : undefined,
          encounter: input.encounterId ? { connect: { id: input.encounterId } } : undefined,
          creator: { connect: { id: context.actorUserId } },
          orderNumber,
          status: LAB_ORDER_STATUS.ORDERED,
          sourceType: input.sourceType,
          sourceReference: input.sourceReference,
          priority: input.priority ?? LAB_PRIORITY.ROUTINE,
          scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : undefined,
          notes: input.notes,
          items: {
            create: input.items.map((item) => {
              const labTest = testsById.get(item.labTestId);
              if (!labTest) throw new NotFoundError("Lab test not found");
              return {
                labTest: { connect: { id: item.labTestId } },
                lineNumber: item.lineNumber,
                priceSnapshot: priceSnapshotsByTestId.get(item.labTestId) ?? labTest.price,
                testCodeSnapshot: labTest.testCode,
                testNameSnapshot: labTest.name,
                categorySnapshot: labTest.categoryCode
              };
            })
          }
        });
      });
      return mapLabOrder(labOrder);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async updateLabOrderStatus(
    context: LaboratoryServiceContext,
    id: string,
    input: UpdateLabOrderStatusDto
  ): Promise<LabOrderResponseDto> {
    const existing = await this.repositoryFactory().findLabOrderById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Lab order not found");
    this.ensureExpectedVersion(
      existing.version,
      input.expectedVersion,
      "Lab order version conflict"
    );
    this.assertLabOrderStatusTransition(existing.status, input.status);

    try {
      const labOrder = await this.repositoryFactory().updateLabOrder(
        context.hospitalId,
        id,
        input.expectedVersion,
        this.toLabOrderStatusUpdateInput(context.actorUserId, input.status)
      );
      return mapLabOrder(labOrder);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async cancelLabOrder(
    context: LaboratoryServiceContext,
    id: string,
    input: { readonly cancellationReason: string; readonly expectedVersion: number }
  ): Promise<LabOrderResponseDto> {
    const existing = await this.repositoryFactory().findLabOrderById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Lab order not found");
    this.ensureExpectedVersion(
      existing.version,
      input.expectedVersion,
      "Lab order version conflict"
    );
    if (existing.status === LAB_ORDER_STATUS.CANCELLED) {
      throw new ConflictError("Lab order is already cancelled");
    }
    if (!(LAB_ORDER_CANCELLABLE_STATUSES as readonly string[]).includes(existing.status)) {
      throw new BusinessRuleError("Lab order cannot be cancelled from current status");
    }

    try {
      const labOrder = await this.repositoryFactory().updateLabOrder(
        context.hospitalId,
        id,
        input.expectedVersion,
        {
          status: LAB_ORDER_STATUS.CANCELLED,
          cancellationReason: input.cancellationReason,
          cancelledAt: new Date(),
          canceller: { connect: { id: context.actorUserId } },
          updater: { connect: { id: context.actorUserId } }
        }
      );
      return mapLabOrder(labOrder);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async getLabOrderItem(
    context: LaboratoryServiceContext,
    id: string
  ): Promise<LabOrderItemResponseDto> {
    const item = await this.repositoryFactory().findLabOrderItemById(context.hospitalId, id);
    if (!item) throw new NotFoundError("Lab order item not found");
    return mapLabOrderItem(item);
  }

  public updateLabOrderItemStatus(
    context: LaboratoryServiceContext,
    id: string,
    input: UpdateLabOrderItemStatusDto
  ): Promise<LabOrderItemResponseDto> {
    return this.applyLabOrderItemStatus(context, id, input);
  }

  public async getLabResult(
    context: LaboratoryServiceContext,
    id: string
  ): Promise<LabResultResponseDto> {
    const result = await this.repositoryFactory().findLabResultById(context.hospitalId, id);
    if (!result) throw new NotFoundError("Lab result not found");
    return mapLabResult(result);
  }

  public async enterLabResult(
    context: LaboratoryServiceContext,
    labOrderItemId: string,
    input: EnterLabResultDto
  ): Promise<LabResultResponseDto> {
    this.validateResultContent(input);
    const item = await this.repositoryFactory().findLabOrderItemById(
      context.hospitalId,
      labOrderItemId
    );
    if (!item) throw new NotFoundError("Lab order item not found");
    this.assertResultEntryAllowed(item);
    const existingResult = await this.repositoryFactory().findLabResultByOrderItemId(
      context.hospitalId,
      labOrderItemId
    );
    if (existingResult)
      throw new BusinessRuleError("Lab result already exists for this order item");

    try {
      const result = await this.transactionRunner(async (client) => {
        const repository = this.repositoryFactory(client);
        const created = await repository.createLabResult({
          labOrderItem: { connect: { id: labOrderItemId } },
          resultText: input.resultText,
          resultJson: input.resultJson as Prisma.InputJsonObject | undefined,
          abnormalFlag: input.abnormalFlag ?? false,
          referenceRange: input.referenceRange,
          unit: input.unit,
          interpretation: input.interpretation,
          entrant: { connect: { id: context.actorUserId } }
        });
        await repository.updateLabOrderItem(
          labOrderItemId,
          item.version,
          this.toLabOrderItemStatusUpdateInput(context.actorUserId, LAB_ORDER_ITEM_STATUS.COMPLETED)
        );
        return created;
      });
      return mapLabResult(result);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async updateLabResult(
    context: LaboratoryServiceContext,
    id: string,
    input: UpdateLabResultDto
  ): Promise<LabResultResponseDto> {
    this.validateResultContent(input);
    const existing = await this.repositoryFactory().findLabResultById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Lab result not found");
    this.ensureExpectedVersion(
      existing.version,
      input.expectedVersion,
      "Lab result version conflict"
    );
    this.assertResultUpdateAllowed(existing);

    try {
      const updated = await this.repositoryFactory().updateLabResult(
        id,
        input.expectedVersion,
        this.toLabResultUpdateInput(context.actorUserId, input)
      );
      return mapLabResult(updated);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async verifyLabResult(
    context: LaboratoryServiceContext,
    id: string,
    input: VerifyLabResultDto
  ): Promise<LabResultResponseDto> {
    const existing = await this.repositoryFactory().findLabResultById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Lab result not found");
    this.ensureExpectedVersion(
      existing.version,
      input.expectedVersion,
      "Lab result version conflict"
    );
    this.assertResultVerificationAllowed(existing);

    try {
      const verified = await this.repositoryFactory().updateLabResult(
        id,
        input.expectedVersion,
        this.toLabResultVerificationInput(context.actorUserId, input)
      );
      return mapLabResult(verified);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async getPatientLabHistory(
    context: LaboratoryServiceContext,
    input: Omit<PatientLabHistoryFilters, "hospitalId">
  ): Promise<PaginatedResponseDto<PatientLabHistoryResponseDto>> {
    const patient = await this.identifierResolver.resolvePatientId(
      context.hospitalId,
      input.patientId
    );
    const result = await this.repositoryFactory().searchPatientLabHistory({
      ...input,
      patientId: patient.id,
      hospitalId: context.hospitalId
    });
    return mapPaginated({ ...result, page: input.page, size: input.size }, mapPatientLabHistory);
  }

  private async ensureUniqueLabTestCode(
    hospitalId: string,
    testCode: string,
    excludingId?: string
  ): Promise<void> {
    const duplicate = await this.repositoryFactory().findLabTestByCode(hospitalId, testCode);
    if (duplicate && duplicate.id !== excludingId) {
      throw new ConflictError("Lab test code already exists");
    }
  }

  private async ensureDepartmentBelongsToHospital(
    hospitalId: string,
    departmentId?: string | null
  ): Promise<void> {
    if (!departmentId) return;
    const department = await this.references.departments.findById(hospitalId, departmentId);
    if (!department) throw new NotFoundError("Department not found");
  }

  private async ensurePatientBelongsToHospital(
    hospitalId: string,
    patientId: string
  ): Promise<void> {
    const patient = await this.references.patients.findById(hospitalId, patientId);
    if (!patient) throw new NotFoundError("Patient not found");
  }

  private ensureExpectedVersion(
    currentVersion: number,
    expectedVersion: number,
    message = "Lab test version conflict"
  ): void {
    if (currentVersion !== expectedVersion) throw new ConflictError(message);
  }

  private toLabTestUpdateInput(
    actorUserId: string,
    input: UpdateLabTestDto
  ): Prisma.LabTestUpdateInput {
    return {
      testCode: input.testCode,
      name: input.name,
      categoryCode: input.categoryCode,
      description: input.description,
      price: input.price,
      durationMinutes: input.durationMinutes,
      preparation: input.preparation,
      department:
        input.departmentId === undefined
          ? undefined
          : input.departmentId === null
            ? { disconnect: true }
            : { connect: { id: input.departmentId } },
      active: input.active,
      updater: { connect: { id: actorUserId } }
    };
  }

  private mapPersistenceError(error: unknown): never {
    if (isPrismaKnownError(error, "P2025")) {
      throw new ConflictError("Lab test version conflict");
    }
    if (isPrismaKnownError(error, "P2002")) {
      throw new ConflictError("Lab test code already exists");
    }
    throw error;
  }

  private async validateCreateLabOrder(
    context: LaboratoryServiceContext,
    input: CreateLabOrderDto
  ): Promise<void> {
    const patient = await this.references.patients.findById(context.hospitalId, input.patientId);
    if (!patient) throw new NotFoundError("Patient not found");
    if (patient.status !== "active") throw new BusinessRuleError("Patient is not active");

    if (input.doctorId) {
      const doctor = await this.references.doctors.findById(context.hospitalId, input.doctorId);
      if (!doctor) throw new NotFoundError("Doctor not found");
      if (!doctor.active) throw new BusinessRuleError("Doctor is not active");
    }

    if (input.encounterId) {
      const encounter = await this.references.encounters.findById(
        context.hospitalId,
        input.encounterId
      );
      if (!encounter) throw new NotFoundError("Encounter not found");
      if (encounter.patientId !== input.patientId) {
        throw new BusinessRuleError("Encounter does not belong to the selected patient");
      }
      if (input.doctorId && encounter.doctorId && encounter.doctorId !== input.doctorId) {
        throw new BusinessRuleError("Encounter does not belong to the selected doctor");
      }
    }

    this.validateOrderItems(input.items);
  }

  private validateOrderItems(
    items: readonly { readonly labTestId: string; readonly lineNumber: number }[]
  ): void {
    if (items.length === 0) throw new BusinessRuleError("At least one lab test is required");
    const testIds = new Set<string>();
    const lineNumbers = new Set<number>();
    items.forEach((item) => {
      if (testIds.has(item.labTestId)) throw new ConflictError("Duplicate lab test in order");
      if (lineNumbers.has(item.lineNumber))
        throw new ConflictError("Duplicate line number in order");
      testIds.add(item.labTestId);
      lineNumbers.add(item.lineNumber);
    });
  }

  private ensureAllTestsActive(
    requestedItems: readonly { readonly labTestId: string }[],
    tests: readonly { readonly id: string; readonly active: boolean }[]
  ): void {
    if (tests.length !== requestedItems.length) throw new NotFoundError("Lab test not found");
    const inactive = tests.find((test) => !test.active);
    if (inactive) throw new BusinessRuleError("Inactive lab tests cannot be ordered");
  }

  private async resolveLabOrderPriceSnapshots(
    context: LaboratoryServiceContext,
    tests: readonly { readonly id: string; readonly testCode: string; readonly price: unknown }[]
  ): Promise<Map<string, number>> {
    const snapshots = new Map<string, number>();
    await Promise.all(
      tests.map(async (test) => {
        const mapping = await this.laboratoryBillingMapping.getMapping(context, test.testCode, {});
        const mappedAmount = Number(mapping.amount);
        snapshots.set(
          test.id,
          mapping.mappingState === "CONFIGURED" && Number.isFinite(mappedAmount)
            ? mappedAmount
            : Number(test.price)
        );
      })
    );
    return snapshots;
  }

  private assertLabOrderStatusTransition(currentStatus: string, nextStatus: string): void {
    const allowed =
      LAB_ORDER_STATUS_TRANSITIONS[currentStatus as keyof typeof LAB_ORDER_STATUS_TRANSITIONS];
    if (!(allowed as readonly string[]).includes(nextStatus)) {
      throw new BusinessRuleError("Invalid lab order status transition");
    }
  }

  private async applyLabOrderItemStatus(
    context: LaboratoryServiceContext,
    id: string,
    input: UpdateLabOrderItemStatusDto
  ): Promise<LabOrderItemResponseDto> {
    const existing = await this.repositoryFactory().findLabOrderItemById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Lab order item not found");
    this.ensureExpectedVersion(
      existing.version,
      input.expectedVersion,
      "Lab order item version conflict"
    );
    if (
      input.status === LAB_ORDER_ITEM_STATUS.SAMPLE_RECEIVED &&
      existing.status === LAB_ORDER_ITEM_STATUS.SAMPLE_RECEIVED
    ) {
      await this.laboratoryChargeAutomation.provisionForSampleReceivedItem(context, existing);
      return mapLabOrderItem(existing);
    }
    this.assertLabOrderItemCanTransition(existing, input.status);
    const shouldProvisionLaboratoryCharge =
      input.status === LAB_ORDER_ITEM_STATUS.SAMPLE_RECEIVED &&
      existing.status !== LAB_ORDER_ITEM_STATUS.SAMPLE_RECEIVED;

    try {
      const updated = await this.repositoryFactory().updateLabOrderItem(
        id,
        input.expectedVersion,
        this.toLabOrderItemStatusUpdateInput(context.actorUserId, input.status)
      );
      if (shouldProvisionLaboratoryCharge) {
        await this.laboratoryChargeAutomation.provisionForSampleReceivedItem(context, {
          ...existing,
          ...updated,
          labOrder: existing.labOrder,
          labTest: existing.labTest
        });
      }
      return mapLabOrderItem(updated);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  private assertLabOrderItemCanTransition(
    current: {
      readonly status: string;
      readonly sampleCollectedAt: Date | null;
      readonly sampleReceivedAt: Date | null;
      readonly labOrder: { readonly status: string };
    },
    nextStatus: string
  ): void {
    if (current.labOrder.status === LAB_ORDER_STATUS.CANCELLED) {
      throw new BusinessRuleError("Cannot update item for a cancelled lab order");
    }
    if (current.status === LAB_ORDER_ITEM_STATUS.CANCELLED) {
      throw new ConflictError("Lab order item is already cancelled");
    }
    if (nextStatus === LAB_ORDER_ITEM_STATUS.SAMPLE_COLLECTED && current.sampleCollectedAt) {
      throw new ConflictError("Sample already collected");
    }
    if (nextStatus === LAB_ORDER_ITEM_STATUS.SAMPLE_RECEIVED && current.sampleReceivedAt) {
      throw new ConflictError("Sample already received");
    }

    const allowed =
      LAB_ORDER_ITEM_STATUS_TRANSITIONS[
        current.status as keyof typeof LAB_ORDER_ITEM_STATUS_TRANSITIONS
      ];
    if (!(allowed as readonly string[]).includes(nextStatus)) {
      if (nextStatus === LAB_ORDER_ITEM_STATUS.SAMPLE_RECEIVED && !current.sampleCollectedAt) {
        throw new BusinessRuleError("Sample cannot be received before collection");
      }
      throw new BusinessRuleError("Invalid lab order item status transition");
    }
  }

  private assertResultEntryAllowed(current: {
    readonly status: string;
    readonly labOrder: { readonly status: string };
  }): void {
    if (current.labOrder.status === LAB_ORDER_STATUS.CANCELLED) {
      throw new BusinessRuleError("Cannot enter result for a cancelled lab order");
    }
    if (current.status === LAB_ORDER_ITEM_STATUS.CANCELLED) {
      throw new BusinessRuleError("Cannot enter result for a cancelled lab order item");
    }
    if (current.status !== LAB_ORDER_ITEM_STATUS.IN_PROGRESS) {
      throw new BusinessRuleError("Lab result can only be entered when item is in progress");
    }
  }

  private assertResultUpdateAllowed(current: {
    readonly verifiedBy: string | null;
    readonly verifiedAt: Date | null;
    readonly labOrderItem: {
      readonly status: string;
      readonly labOrder: { readonly status: string };
    };
  }): void {
    if (current.verifiedBy || current.verifiedAt) {
      throw new BusinessRuleError("Verified lab results cannot be updated");
    }
    if (current.labOrderItem.labOrder.status === LAB_ORDER_STATUS.CANCELLED) {
      throw new ConflictError("Parent lab order is cancelled");
    }
    if (current.labOrderItem.status === LAB_ORDER_ITEM_STATUS.CANCELLED) {
      throw new ConflictError("Parent lab order item is cancelled");
    }
  }

  private assertResultVerificationAllowed(current: {
    readonly verifiedBy: string | null;
    readonly verifiedAt: Date | null;
    readonly labOrderItem: {
      readonly status: string;
      readonly labOrder: { readonly status: string };
    };
  }): void {
    if (current.verifiedBy || current.verifiedAt) {
      throw new ConflictError("Lab result is already verified");
    }
    if (current.labOrderItem.labOrder.status === LAB_ORDER_STATUS.CANCELLED) {
      throw new ConflictError("Parent lab order is cancelled");
    }
    if (current.labOrderItem.status === LAB_ORDER_ITEM_STATUS.CANCELLED) {
      throw new ConflictError("Parent lab order item is cancelled");
    }
    if (current.labOrderItem.status !== LAB_ORDER_ITEM_STATUS.COMPLETED) {
      throw new BusinessRuleError("Lab result can only be verified when item is completed");
    }
  }

  private validateResultContent(input: EnterLabResultDto): void {
    const hasText = typeof input.resultText === "string" && input.resultText.trim().length > 0;
    const hasJson = input.resultJson !== undefined && Object.keys(input.resultJson).length > 0;

    if (!hasText && !hasJson) {
      throw new BusinessRuleError("Lab result content is required");
    }
    if (input.resultText !== undefined && input.resultText.trim().length === 0) {
      throw new BusinessRuleError("Lab result text cannot be empty");
    }
    if (input.resultJson !== undefined && Object.keys(input.resultJson).length === 0) {
      throw new BusinessRuleError("Lab result JSON cannot be empty");
    }
  }

  private toLabResultUpdateInput(
    actorUserId: string,
    input: UpdateLabResultDto
  ): Prisma.LabResultUpdateInput {
    return {
      resultText: input.resultText,
      resultJson: input.resultJson as Prisma.InputJsonObject | undefined,
      abnormalFlag: input.abnormalFlag,
      referenceRange: input.referenceRange,
      unit: input.unit,
      interpretation: input.interpretation,
      updater: { connect: { id: actorUserId } }
    };
  }

  private toLabResultVerificationInput(
    actorUserId: string,
    input: VerifyLabResultDto
  ): Prisma.LabResultUpdateInput {
    const now = new Date();
    return {
      verifier: { connect: { id: actorUserId } },
      verifiedAt: now,
      verificationNotes: input.verificationNotes,
      publishedAt: now,
      updater: { connect: { id: actorUserId } }
    };
  }

  private toLabOrderItemStatusUpdateInput(
    actorUserId: string,
    status: string
  ): Prisma.LabOrderItemUpdateInput {
    const now = new Date();
    return {
      status: status as Prisma.EnumLabOrderItemStatusFieldUpdateOperationsInput["set"],
      sampleCollectedAt: status === LAB_ORDER_ITEM_STATUS.SAMPLE_COLLECTED ? now : undefined,
      collector:
        status === LAB_ORDER_ITEM_STATUS.SAMPLE_COLLECTED
          ? { connect: { id: actorUserId } }
          : undefined,
      sampleReceivedAt: status === LAB_ORDER_ITEM_STATUS.SAMPLE_RECEIVED ? now : undefined,
      receiver:
        status === LAB_ORDER_ITEM_STATUS.SAMPLE_RECEIVED
          ? { connect: { id: actorUserId } }
          : undefined,
      testingStartedAt: status === LAB_ORDER_ITEM_STATUS.IN_PROGRESS ? now : undefined,
      completedAt: status === LAB_ORDER_ITEM_STATUS.COMPLETED ? now : undefined,
      cancelledAt: status === LAB_ORDER_ITEM_STATUS.CANCELLED ? now : undefined,
      canceller:
        status === LAB_ORDER_ITEM_STATUS.CANCELLED ? { connect: { id: actorUserId } } : undefined,
      updater: { connect: { id: actorUserId } }
    };
  }

  private toLabOrderStatusUpdateInput(
    actorUserId: string,
    status: string
  ): Prisma.LabOrderUpdateInput {
    const now = new Date();
    return {
      status: status as Prisma.EnumLabOrderStatusFieldUpdateOperationsInput["set"],
      sampleCollectedAt: status === LAB_ORDER_STATUS.SAMPLE_COLLECTED ? now : undefined,
      sampleReceivedAt: status === LAB_ORDER_STATUS.SAMPLE_RECEIVED ? now : undefined,
      testingStartedAt: status === LAB_ORDER_STATUS.IN_PROGRESS ? now : undefined,
      completedAt: status === LAB_ORDER_STATUS.COMPLETED ? now : undefined,
      updater: { connect: { id: actorUserId } }
    };
  }
}

export const laboratoryService = new LaboratoryService();

function isPrismaKnownError(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { readonly code?: unknown }).code === code
  );
}
