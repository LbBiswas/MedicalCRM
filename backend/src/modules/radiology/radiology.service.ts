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
  RADIOLOGY_CANCELLABLE_STATUSES,
  RADIOLOGY_ORDER_STATUS,
  RADIOLOGY_ORDER_STATUS_TRANSITIONS,
  RADIOLOGY_PRIORITY,
  RADIOLOGY_RESULT_ENTRY_STATUSES
} from "./radiology.constants";
import type {
  ApproveRadiologyResultDto,
  CreateRadiologyOrderDto,
  CreateRadiologyTestDto,
  EnterRadiologyResultDto,
  PaginatedResponseDto,
  PatientRadiologyHistoryResponseDto,
  RadiologyOrderItemResponseDto,
  RadiologyOrderResponseDto,
  RadiologyResultResponseDto,
  RadiologyTestResponseDto,
  UpdateRadiologyOrderStatusDto,
  UpdateRadiologyResultDto,
  UpdateRadiologyTestDto
} from "./radiology.dto";
import {
  mapPaginated,
  mapPatientRadiologyHistory,
  mapRadiologyOrder,
  mapRadiologyOrderItem,
  mapRadiologyResult,
  mapRadiologyTest
} from "./radiology.mapper";
import { PrismaRadiologyRepository } from "./radiology.repository";
import {
  radiologyBillingMappingService,
  type RadiologyBillingMappingService
} from "./radiology-billing-mapping.service";
import {
  radiologyChargeAutomationService,
  type RadiologyChargeAutomationService
} from "./radiology-charge.service";
import type { RadiologyRepository } from "./radiology.repository.interface";
import type {
  PatientRadiologyHistoryFilters,
  RadiologyOrderSearchFilters,
  RadiologyServiceContext,
  RadiologyTestSearchFilters
} from "./radiology.types";

const RADIOLOGY_ORDER_PREFIX = "RAD";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type RepositoryFactory = (client?: TransactionClient) => RadiologyRepository;
type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;
type RadiologyChargeAutomationPort = Pick<
  RadiologyChargeAutomationService,
  "provisionForApprovedResultItem"
>;
type RadiologyBillingMappingPort = Pick<RadiologyBillingMappingService, "getMapping">;

interface RadiologyReferenceRepositories {
  readonly departments: Pick<DepartmentsRepository, "findById">;
  readonly patients: Pick<PatientsRepository, "findById">;
  readonly doctors: Pick<DoctorsRepository, "findById">;
  readonly encounters: Pick<EncounterRepository, "findById">;
}

export class RadiologyService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = (client?: TransactionClient) =>
      new PrismaRadiologyRepository(client),
    private readonly numberGenerator: Pick<
      NumberGeneratorService,
      "generate"
    > = new NumberGeneratorService(),
    private readonly references: RadiologyReferenceRepositories = {
      departments: new DepartmentsRepository(),
      patients: new PatientsRepository(),
      doctors: new DoctorsRepository(),
      encounters: new PrismaEncounterRepository()
    },
    private readonly transactionRunner: TransactionRunner = runInTransaction,
    private readonly identifierResolver: Pick<
      BusinessIdentifierResolver,
      "resolvePatientId"
    > = new BusinessIdentifierResolver(),
    private readonly chargeAutomation: RadiologyChargeAutomationPort = radiologyChargeAutomationService,
    private readonly billingMapping: RadiologyBillingMappingPort = radiologyBillingMappingService
  ) {}

  public async searchRadiologyTests(
    context: RadiologyServiceContext,
    input: Omit<RadiologyTestSearchFilters, "hospitalId">
  ): Promise<PaginatedResponseDto<RadiologyTestResponseDto>> {
    const result = await this.repositoryFactory().searchRadiologyTests({
      ...input,
      hospitalId: context.hospitalId
    });
    return mapPaginated({ ...result, page: input.page, size: input.size }, mapRadiologyTest);
  }

  public async getRadiologyTest(
    context: RadiologyServiceContext,
    id: string
  ): Promise<RadiologyTestResponseDto> {
    const test = await this.repositoryFactory().findRadiologyTestById(context.hospitalId, id);
    if (!test) throw new NotFoundError("Radiology test not found");
    return mapRadiologyTest(test);
  }

  public async createRadiologyTest(
    context: RadiologyServiceContext,
    input: CreateRadiologyTestDto
  ): Promise<RadiologyTestResponseDto> {
    await this.ensureDepartmentBelongsToHospital(context.hospitalId, input.departmentId);
    await this.ensureUniqueTestCode(context.hospitalId, input.testCode);

    try {
      const test = await this.repositoryFactory().createRadiologyTest({
        hospital: { connect: { id: context.hospitalId } },
        testCode: input.testCode,
        name: input.name,
        categoryCode: input.categoryCode,
        modality: input.modality,
        bodyPart: input.bodyPart,
        description: input.description,
        price: input.price,
        durationMinutes: input.durationMinutes,
        preparation: input.preparation,
        department: input.departmentId ? { connect: { id: input.departmentId } } : undefined,
        active: input.active ?? true,
        creator: { connect: { id: context.actorUserId } }
      });
      return mapRadiologyTest(test);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async updateRadiologyTest(
    context: RadiologyServiceContext,
    id: string,
    input: UpdateRadiologyTestDto
  ): Promise<RadiologyTestResponseDto> {
    const existing = await this.repositoryFactory().findRadiologyTestById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Radiology test not found");
    this.ensureExpectedVersion(
      existing.version,
      input.expectedVersion,
      "Radiology test version conflict"
    );
    await this.ensureDepartmentBelongsToHospital(
      context.hospitalId,
      input.departmentId ?? undefined
    );
    if (input.testCode && input.testCode !== existing.testCode) {
      await this.ensureUniqueTestCode(context.hospitalId, input.testCode, id);
    }

    try {
      const test = await this.repositoryFactory().updateRadiologyTest(
        context.hospitalId,
        id,
        input.expectedVersion,
        {
          testCode: input.testCode,
          name: input.name,
          categoryCode: input.categoryCode,
          modality: input.modality,
          bodyPart: input.bodyPart,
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
          updater: { connect: { id: context.actorUserId } }
        }
      );
      return mapRadiologyTest(test);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async searchRadiologyOrders(
    context: RadiologyServiceContext,
    input: Omit<RadiologyOrderSearchFilters, "hospitalId">
  ): Promise<PaginatedResponseDto<RadiologyOrderResponseDto>> {
    const result = await this.repositoryFactory().searchRadiologyOrders({
      ...input,
      hospitalId: context.hospitalId
    });
    return mapPaginated({ ...result, page: input.page, size: input.size }, mapRadiologyOrder);
  }

  public async getRadiologyOrder(
    context: RadiologyServiceContext,
    id: string
  ): Promise<RadiologyOrderResponseDto> {
    const repository = this.repositoryFactory();
    const order = UUID_PATTERN.test(id)
      ? await repository.findRadiologyOrderById(context.hospitalId, id)
      : await repository.findRadiologyOrderByNumber(context.hospitalId, id);
    if (!order) throw new NotFoundError("Radiology order not found");
    return mapRadiologyOrder(order);
  }

  public async createRadiologyOrder(
    context: RadiologyServiceContext,
    input: CreateRadiologyOrderDto
  ): Promise<RadiologyOrderResponseDto> {
    await this.validateCreateOrder(context, input);
    const services = await this.repositoryFactory().findRadiologyServicesByIds(
      context.hospitalId,
      input.items.map((item) => item.radiologyServiceId)
    );
    this.ensureAllServicesActive(input.items, services);
    const servicesById = new Map(services.map((service) => [service.id, service]));
    const priceSnapshotsByServiceId = await this.resolveOrderPriceSnapshots(context, services);

    try {
      const order = await this.transactionRunner(async (client) => {
        const repository = this.repositoryFactory(client);
        const orderNumber = await this.numberGenerator.generate(
          context.hospitalId,
          NUMBER_SEQUENCE_ENTITIES.RADIOLOGY_ORDER,
          RADIOLOGY_ORDER_PREFIX,
          { client }
        );
        return repository.createRadiologyOrderFromServices({
          hospitalId: context.hospitalId,
          patientId: input.patientId,
          doctorId: input.doctorId,
          departmentId: input.departmentId,
          appointmentId: input.appointmentId,
          encounterId: input.encounterId,
          pfaId: input.pfaId,
          createdBy: context.actorUserId,
          orderNumber,
          status: RADIOLOGY_ORDER_STATUS.ORDERED,
          sourceType: input.sourceType,
          sourceReference: input.sourceReference,
          priority: input.priority ?? RADIOLOGY_PRIORITY.ROUTINE,
          scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : undefined,
          notes: input.notes,
          items: input.items.map((item) => {
            const service = servicesById.get(item.radiologyServiceId);
            if (!service) throw new NotFoundError("Radiology service not found");
            const priceSnapshot = priceSnapshotsByServiceId.get(service.id);
            if (priceSnapshot === undefined)
              throw new BusinessRuleError("Radiology billing service version mapping is required");
            return {
              radiologyServiceId: item.radiologyServiceId,
              lineNumber: item.lineNumber,
              serviceNumberSnapshot: service.serviceNumber,
              serviceNameSnapshot: service.serviceName,
              serviceCategorySnapshot: service.category?.name ?? "Uncategorized",
              clinicalDescriptionSnapshot: service.clinicalDescription,
              preparationInstructionsSnapshot: service.preparationInstructions,
              estimatedDurationMinutesSnapshot: service.estimatedDurationMinutes,
              priceSnapshot
            };
          })
        });
      });
      return mapRadiologyOrder(order);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async updateRadiologyOrderStatus(
    context: RadiologyServiceContext,
    id: string,
    input: UpdateRadiologyOrderStatusDto
  ): Promise<RadiologyOrderResponseDto> {
    const existing = await this.repositoryFactory().findRadiologyOrderById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Radiology order not found");
    this.ensureExpectedVersion(
      existing.version,
      input.expectedVersion,
      "Radiology order version conflict"
    );
    this.assertStatusTransition(existing.status, input.status);

    try {
      const order = await this.transactionRunner(async (client) => {
        const repository = this.repositoryFactory(client);
        const updated = await repository.updateRadiologyOrder(
          context.hospitalId,
          id,
          input.expectedVersion,
          this.toOrderStatusUpdate(context.actorUserId, input.status, input.reason)
        );
        await repository.updateRadiologyOrderItemsForOrder(
          id,
          existing.status,
          this.toOrderItemStatusUpdateMany(context.actorUserId, input.status, input.reason)
        );
        return updated;
      });
      return mapRadiologyOrder(order);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async cancelRadiologyOrder(
    context: RadiologyServiceContext,
    id: string,
    input: { readonly cancellationReason: string; readonly expectedVersion: number }
  ): Promise<RadiologyOrderResponseDto> {
    const existing = await this.repositoryFactory().findRadiologyOrderById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Radiology order not found");
    this.ensureExpectedVersion(
      existing.version,
      input.expectedVersion,
      "Radiology order version conflict"
    );
    if (existing.status === RADIOLOGY_ORDER_STATUS.CANCELLED)
      throw new ConflictError("Radiology order is already cancelled");
    if (!(RADIOLOGY_CANCELLABLE_STATUSES as readonly string[]).includes(existing.status)) {
      throw new BusinessRuleError("Radiology order cannot be cancelled from current status");
    }

    try {
      const order = await this.transactionRunner(async (client) => {
        const repository = this.repositoryFactory(client);
        const updated = await repository.updateRadiologyOrder(
          context.hospitalId,
          id,
          input.expectedVersion,
          {
            status: RADIOLOGY_ORDER_STATUS.CANCELLED,
            cancellationReason: input.cancellationReason,
            cancelledAt: new Date(),
            canceller: { connect: { id: context.actorUserId } },
            updater: { connect: { id: context.actorUserId } }
          }
        );
        await repository.updateRadiologyOrderItemsForOrder(
          id,
          existing.status,
          this.toOrderItemStatusUpdateMany(
            context.actorUserId,
            RADIOLOGY_ORDER_STATUS.CANCELLED,
            input.cancellationReason
          )
        );
        return updated;
      });
      return mapRadiologyOrder(order);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async getRadiologyOrderItem(
    context: RadiologyServiceContext,
    id: string
  ): Promise<RadiologyOrderItemResponseDto> {
    const item = await this.repositoryFactory().findRadiologyOrderItemById(context.hospitalId, id);
    if (!item) throw new NotFoundError("Radiology order item not found");
    return mapRadiologyOrderItem(item);
  }

  public async enterRadiologyResult(
    context: RadiologyServiceContext,
    radiologyOrderItemId: string,
    input: EnterRadiologyResultDto
  ): Promise<RadiologyResultResponseDto> {
    this.validateResultContent(input);
    const item = await this.repositoryFactory().findRadiologyOrderItemById(
      context.hospitalId,
      radiologyOrderItemId
    );
    if (!item) throw new NotFoundError("Radiology order item not found");
    this.assertResultEntryAllowed(item.status, item.radiologyOrder.status);
    const existingResult = await this.repositoryFactory().findRadiologyResultByOrderItemId(
      context.hospitalId,
      radiologyOrderItemId
    );
    if (existingResult)
      throw new BusinessRuleError("Radiology result already exists for this order item");

    try {
      const result = await this.transactionRunner(async (client) => {
        const repository = this.repositoryFactory(client);
        const created = await repository.createRadiologyResult({
          radiologyOrderItem: { connect: { id: radiologyOrderItemId } },
          resultText: input.resultText,
          resultJson: input.resultJson as Prisma.InputJsonObject | undefined,
          findings: input.findings,
          impression: input.impression,
          recommendation: input.recommendation,
          entrant: { connect: { id: context.actorUserId } }
        });
        await repository.updateRadiologyOrderItem(
          radiologyOrderItemId,
          item.version,
          this.toOrderItemStatusUpdate(context.actorUserId, RADIOLOGY_ORDER_STATUS.RESULT_PENDING)
        );
        if (item.radiologyOrder.status === RADIOLOGY_ORDER_STATUS.COMPLETED) {
          await repository.updateRadiologyOrder(
            context.hospitalId,
            item.radiologyOrder.id,
            item.radiologyOrder.version,
            this.toOrderStatusUpdate(context.actorUserId, RADIOLOGY_ORDER_STATUS.RESULT_PENDING)
          );
        }
        return created;
      });
      return mapRadiologyResult(result);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async updateRadiologyResult(
    context: RadiologyServiceContext,
    id: string,
    input: UpdateRadiologyResultDto
  ): Promise<RadiologyResultResponseDto> {
    this.validateResultContent(input);
    const existing = await this.repositoryFactory().findRadiologyResultById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Radiology result not found");
    this.ensureExpectedVersion(
      existing.version,
      input.expectedVersion,
      "Radiology result version conflict"
    );
    if (existing.approvedAt || existing.approvedBy)
      throw new BusinessRuleError("Approved radiology results cannot be updated");

    try {
      const result = await this.repositoryFactory().updateRadiologyResult(
        id,
        input.expectedVersion,
        {
          resultText: input.resultText,
          resultJson: input.resultJson as Prisma.InputJsonObject | undefined,
          findings: input.findings,
          impression: input.impression,
          recommendation: input.recommendation,
          updater: { connect: { id: context.actorUserId } }
        }
      );
      return mapRadiologyResult(result);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async approveRadiologyResult(
    context: RadiologyServiceContext,
    id: string,
    input: ApproveRadiologyResultDto
  ): Promise<RadiologyResultResponseDto> {
    const existing = await this.repositoryFactory().findRadiologyResultById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Radiology result not found");
    this.ensureExpectedVersion(
      existing.version,
      input.expectedVersion,
      "Radiology result version conflict"
    );
    if (existing.approvedAt || existing.approvedBy)
      throw new ConflictError("Radiology result is already approved");
    if (existing.radiologyOrderItem.status !== RADIOLOGY_ORDER_STATUS.RESULT_PENDING) {
      throw new BusinessRuleError(
        "Radiology result can only be approved from result pending status"
      );
    }

    try {
      const approved = await this.transactionRunner(async (client) => {
        const repository = this.repositoryFactory(client);
        const updated = await repository.updateRadiologyResult(id, input.expectedVersion, {
          approver: { connect: { id: context.actorUserId } },
          approvedAt: new Date(),
          approvalNotes: input.approvalNotes,
          publishedAt: new Date(),
          updater: { connect: { id: context.actorUserId } }
        });
        await repository.updateRadiologyOrderItem(
          existing.radiologyOrderItemId,
          existing.radiologyOrderItem.version,
          this.toOrderItemStatusUpdate(context.actorUserId, RADIOLOGY_ORDER_STATUS.RESULT_APPROVED)
        );
        if (
          existing.radiologyOrderItem.radiologyOrder.status ===
          RADIOLOGY_ORDER_STATUS.RESULT_PENDING
        ) {
          await repository.updateRadiologyOrder(
            context.hospitalId,
            existing.radiologyOrderItem.radiologyOrder.id,
            existing.radiologyOrderItem.radiologyOrder.version,
            this.toOrderStatusUpdate(context.actorUserId, RADIOLOGY_ORDER_STATUS.RESULT_APPROVED)
          );
        }
        return updated;
      });
      const approvedItem = await this.repositoryFactory().findRadiologyOrderItemById(
        context.hospitalId,
        approved.radiologyOrderItemId
      );
      if (!approvedItem) throw new NotFoundError("Radiology order item not found");
      await this.chargeAutomation.provisionForApprovedResultItem(
        context,
        approvedItem,
        approved.approvedAt
      );
      return mapRadiologyResult(approved);
    } catch (error) {
      this.mapPersistenceError(error);
    }
  }

  public async getPatientRadiologyHistory(
    context: RadiologyServiceContext,
    input: Omit<PatientRadiologyHistoryFilters, "hospitalId">
  ): Promise<PaginatedResponseDto<PatientRadiologyHistoryResponseDto>> {
    const patient = await this.identifierResolver.resolvePatientId(
      context.hospitalId,
      input.patientId
    );
    const result = await this.repositoryFactory().searchPatientRadiologyHistory({
      ...input,
      patientId: patient.id,
      hospitalId: context.hospitalId
    });
    return mapPaginated(
      { ...result, page: input.page, size: input.size },
      mapPatientRadiologyHistory
    );
  }

  private async validateCreateOrder(
    context: RadiologyServiceContext,
    input: CreateRadiologyOrderDto
  ): Promise<void> {
    await this.ensurePatientBelongsToHospital(context.hospitalId, input.patientId);
    if (input.doctorId)
      await this.ensureDoctorBelongsToHospital(context.hospitalId, input.doctorId);
    if (input.departmentId)
      await this.ensureDepartmentBelongsToHospital(context.hospitalId, input.departmentId);
    if (input.encounterId) {
      const encounter = await this.references.encounters.findById(
        context.hospitalId,
        input.encounterId
      );
      if (!encounter) throw new NotFoundError("Encounter not found");
      if (encounter.patientId !== input.patientId)
        throw new BusinessRuleError("Encounter does not belong to the selected patient");
    }
    this.validateOrderItems(input.items);
  }

  private validateOrderItems(
    items: readonly { readonly radiologyServiceId: string; readonly lineNumber: number }[]
  ): void {
    const serviceIds = new Set<string>();
    const lineNumbers = new Set<number>();
    items.forEach((item) => {
      if (serviceIds.has(item.radiologyServiceId))
        throw new ConflictError("Duplicate radiology service in order");
      if (lineNumbers.has(item.lineNumber))
        throw new ConflictError("Duplicate line number in order");
      serviceIds.add(item.radiologyServiceId);
      lineNumbers.add(item.lineNumber);
    });
  }

  private ensureAllServicesActive(
    requested: readonly { readonly radiologyServiceId: string }[],
    services: readonly { readonly id: string; readonly active: boolean; readonly status: string }[]
  ): void {
    if (services.length !== requested.length)
      throw new NotFoundError("Radiology service not found");
    if (services.some((service) => !service.active || service.status !== "ACTIVE"))
      throw new BusinessRuleError("Inactive radiology services cannot be ordered");
  }

  private async resolveOrderPriceSnapshots(
    context: RadiologyServiceContext,
    services: readonly { readonly id: string; readonly serviceNumber: string }[]
  ): Promise<ReadonlyMap<string, number>> {
    const asOf = new Date();
    const snapshots = await Promise.all(
      services.map(async (service) => {
        const mapping = await this.billingMapping.getMapping(context, service.serviceNumber, {
          asOf
        });
        if (mapping.resolutionStatus !== "RESOLVED" || mapping.amount === null) {
          throw new BusinessRuleError("Radiology billing service version mapping is required");
        }
        if (!Number.isFinite(mapping.amount) || mapping.amount < 0) {
          throw new BusinessRuleError("Valid radiology service charge is required");
        }
        return [service.id, mapping.amount] as const;
      })
    );
    return new Map(snapshots);
  }

  private async ensureUniqueTestCode(
    hospitalId: string,
    testCode: string,
    excludingId?: string
  ): Promise<void> {
    const duplicate = await this.repositoryFactory().findRadiologyTestByCode(hospitalId, testCode);
    if (duplicate && duplicate.id !== excludingId)
      throw new ConflictError("Radiology test code already exists");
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
    if (patient.status !== "active") throw new BusinessRuleError("Patient is not active");
  }

  private async ensureDoctorBelongsToHospital(hospitalId: string, doctorId: string): Promise<void> {
    const doctor = await this.references.doctors.findById(hospitalId, doctorId);
    if (!doctor) throw new NotFoundError("Doctor not found");
    if (!doctor.active) throw new BusinessRuleError("Doctor is not active");
  }

  private ensureExpectedVersion(
    currentVersion: number,
    expectedVersion: number,
    message: string
  ): void {
    if (currentVersion !== expectedVersion) throw new ConflictError(message);
  }

  private assertStatusTransition(currentStatus: string, nextStatus: string): void {
    const allowed =
      RADIOLOGY_ORDER_STATUS_TRANSITIONS[
        currentStatus as keyof typeof RADIOLOGY_ORDER_STATUS_TRANSITIONS
      ];
    if (!(allowed as readonly string[]).includes(nextStatus))
      throw new BusinessRuleError("Invalid radiology order status transition");
  }

  private assertResultEntryAllowed(itemStatus: string, orderStatus: string): void {
    if (orderStatus === RADIOLOGY_ORDER_STATUS.CANCELLED)
      throw new BusinessRuleError("Cannot enter result for a cancelled radiology order");
    if (!(RADIOLOGY_RESULT_ENTRY_STATUSES as readonly string[]).includes(itemStatus)) {
      throw new BusinessRuleError(
        "Radiology result can only be entered after imaging is completed"
      );
    }
  }

  private validateResultContent(input: EnterRadiologyResultDto): void {
    const hasText = typeof input.resultText === "string" && input.resultText.trim().length > 0;
    const hasJson = input.resultJson !== undefined && Object.keys(input.resultJson).length > 0;
    const hasFindings = typeof input.findings === "string" && input.findings.trim().length > 0;
    const hasImpression =
      typeof input.impression === "string" && input.impression.trim().length > 0;
    if (!hasText && !hasJson && !hasFindings && !hasImpression) {
      throw new BusinessRuleError("Radiology result content is required");
    }
  }

  private toOrderStatusUpdate(
    actorUserId: string,
    status: string,
    reason?: string
  ): Prisma.RadiologyOrderUpdateInput {
    const now = new Date();
    return {
      status: status as Prisma.EnumRadiologyOrderStatusFieldUpdateOperationsInput["set"],
      scheduledAt: status === RADIOLOGY_ORDER_STATUS.SCHEDULED ? now : undefined,
      imagingStartedAt: status === RADIOLOGY_ORDER_STATUS.IN_PROGRESS ? now : undefined,
      imagingCompletedAt: status === RADIOLOGY_ORDER_STATUS.COMPLETED ? now : undefined,
      resultPendingAt: status === RADIOLOGY_ORDER_STATUS.RESULT_PENDING ? now : undefined,
      approvedAt: status === RADIOLOGY_ORDER_STATUS.RESULT_APPROVED ? now : undefined,
      rejectionReason: status === RADIOLOGY_ORDER_STATUS.REJECTED ? reason : undefined,
      repeatReason: status === RADIOLOGY_ORDER_STATUS.REPEAT_REQUIRED ? reason : undefined,
      updater: { connect: { id: actorUserId } }
    };
  }

  private toOrderItemStatusUpdate(
    actorUserId: string,
    status: string
  ): Prisma.RadiologyOrderItemUpdateInput {
    const now = new Date();
    return {
      status: status as Prisma.EnumRadiologyOrderStatusFieldUpdateOperationsInput["set"],
      imagingStartedAt: status === RADIOLOGY_ORDER_STATUS.IN_PROGRESS ? now : undefined,
      imagingCompletedAt: status === RADIOLOGY_ORDER_STATUS.COMPLETED ? now : undefined,
      resultPendingAt: status === RADIOLOGY_ORDER_STATUS.RESULT_PENDING ? now : undefined,
      approvedAt: status === RADIOLOGY_ORDER_STATUS.RESULT_APPROVED ? now : undefined,
      updater: { connect: { id: actorUserId } }
    };
  }

  private toOrderItemStatusUpdateMany(
    actorUserId: string,
    status: string,
    reason?: string
  ): Prisma.RadiologyOrderItemUncheckedUpdateManyInput {
    const now = new Date();
    return {
      status: status as Prisma.EnumRadiologyOrderStatusFieldUpdateOperationsInput["set"],
      imagingStartedAt: status === RADIOLOGY_ORDER_STATUS.IN_PROGRESS ? now : undefined,
      imagingCompletedAt: status === RADIOLOGY_ORDER_STATUS.COMPLETED ? now : undefined,
      resultPendingAt: status === RADIOLOGY_ORDER_STATUS.RESULT_PENDING ? now : undefined,
      approvedAt: status === RADIOLOGY_ORDER_STATUS.RESULT_APPROVED ? now : undefined,
      cancellationReason: status === RADIOLOGY_ORDER_STATUS.CANCELLED ? reason : undefined,
      cancelledAt: status === RADIOLOGY_ORDER_STATUS.CANCELLED ? now : undefined,
      cancelledBy: status === RADIOLOGY_ORDER_STATUS.CANCELLED ? actorUserId : undefined,
      rejectionReason: status === RADIOLOGY_ORDER_STATUS.REJECTED ? reason : undefined,
      repeatReason: status === RADIOLOGY_ORDER_STATUS.REPEAT_REQUIRED ? reason : undefined,
      updatedBy: actorUserId
    };
  }

  private mapPersistenceError(error: unknown): never {
    if (isPrismaKnownError(error, "P2025")) throw new ConflictError("Radiology version conflict");
    if (isPrismaKnownError(error, "P2002")) throw new ConflictError("Radiology duplicate detected");
    throw error;
  }
}

export const radiologyService = new RadiologyService();

function isPrismaKnownError(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { readonly code?: unknown }).code === code
  );
}
