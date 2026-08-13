/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
import type { TransactionClient } from "../../database/transaction";
import { runInTransaction } from "../../database/transaction";
import {
  BusinessRuleError,
  ConflictError,
  NotFoundError,
  ValidationError
} from "../../shared/errors/app-error";
import { NUMBER_SEQUENCE_ENTITIES } from "../../shared/number-generator/number-generator.constants";
import { NumberGeneratorService } from "../../shared/number-generator/number-generator.service";
import { DepartmentsRepository } from "../departments/departments.repository";
import type { RadiologyServiceContext } from "./radiology.types";
import type {
  CreateRadiologyServiceCategoryDto,
  CreateRadiologyServiceDto,
  RadiologyServiceCategoryResponseDto,
  RadiologyServiceResponseDto,
  SearchRadiologyServiceCategoriesDto,
  SearchRadiologyServicesDto,
  UpdateRadiologyServiceCategoryDto,
  UpdateRadiologyServiceDto
} from "./radiology-service-master.dto";
import type { PaginatedResponseDto } from "./radiology.dto";
import {
  mapRadiologyService,
  mapRadiologyServiceCategory
} from "./radiology-service-master.mapper";
import { RadiologyServiceMasterRepository } from "./radiology-service-master.repository";

const CATEGORY_PREFIX = "RSC";
const SERVICE_PREFIX = "RSV";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SERVICE_NUMBER_PATTERN = /^RSV[A-Za-z0-9-]+$/;

type RepositoryFactory = (client?: TransactionClient) => RadiologyServiceMasterRepository;
type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

export class RadiologyServiceMasterService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = (client?: TransactionClient) =>
      new RadiologyServiceMasterRepository(client),
    private readonly numberGenerator: Pick<
      NumberGeneratorService,
      "generate"
    > = new NumberGeneratorService(),
    private readonly departments: Pick<
      DepartmentsRepository,
      "findById"
    > = new DepartmentsRepository(),
    private readonly transactionRunner: TransactionRunner = runInTransaction
  ) {}

  public async searchCategories(
    context: RadiologyServiceContext,
    input: SearchRadiologyServiceCategoriesDto
  ): Promise<PaginatedResponseDto<RadiologyServiceCategoryResponseDto>> {
    const result = await this.repositoryFactory().searchCategories(context.hospitalId, input);
    return this.paginate(result, input.page, input.size, mapRadiologyServiceCategory);
  }

  public async getCategory(
    context: RadiologyServiceContext,
    id: string
  ): Promise<RadiologyServiceCategoryResponseDto> {
    const category = await this.repositoryFactory().findCategoryById(context.hospitalId, id);
    if (!category) throw new NotFoundError("Radiology service category not found");
    return mapRadiologyServiceCategory(category);
  }

  public async createCategory(
    context: RadiologyServiceContext,
    input: CreateRadiologyServiceCategoryDto
  ): Promise<RadiologyServiceCategoryResponseDto> {
    await this.ensureUniqueCategory(context.hospitalId, input.businessCode, input.name);
    const category = await this.transactionRunner(async (client) => {
      const categoryNumber = await this.numberGenerator.generate(
        context.hospitalId,
        NUMBER_SEQUENCE_ENTITIES.RADIOLOGY_SERVICE_CATEGORY,
        CATEGORY_PREFIX,
        { client }
      );
      return this.repositoryFactory(client).createCategory({
        hospitalId: context.hospitalId,
        categoryNumber,
        businessCode: input.businessCode,
        name: input.name,
        description: input.description,
        active: input.active ?? true,
        createdBy: context.actorUserId
      });
    });
    return mapRadiologyServiceCategory(category);
  }

  public async updateCategory(
    context: RadiologyServiceContext,
    id: string,
    input: UpdateRadiologyServiceCategoryDto
  ): Promise<RadiologyServiceCategoryResponseDto> {
    const existing = await this.repositoryFactory().findCategoryById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Radiology service category not found");
    this.ensureExpectedVersion(
      existing.version,
      input.expectedVersion,
      "Radiology service category version conflict"
    );
    await this.ensureUniqueCategory(context.hospitalId, input.businessCode, input.name, id);
    const category = await this.repositoryFactory().updateCategory(
      context.hospitalId,
      id,
      input.expectedVersion,
      {
        businessCode: input.businessCode,
        name: input.name,
        description: input.description,
        active: input.active,
        updatedBy: context.actorUserId
      }
    );
    return mapRadiologyServiceCategory(category);
  }

  public async deactivateCategory(
    context: RadiologyServiceContext,
    id: string,
    expectedVersion: number
  ): Promise<RadiologyServiceCategoryResponseDto> {
    const existing = await this.repositoryFactory().findCategoryById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Radiology service category not found");
    this.ensureExpectedVersion(
      existing.version,
      expectedVersion,
      "Radiology service category version conflict"
    );
    const activeServices = await this.repositoryFactory().countActiveServicesForCategory(
      context.hospitalId,
      id
    );
    if (activeServices > 0)
      throw new BusinessRuleError("Radiology service category has active services");
    return mapRadiologyServiceCategory(
      await this.repositoryFactory().softDeleteCategory(
        context.hospitalId,
        id,
        expectedVersion,
        context.actorUserId
      )
    );
  }

  public async reactivateCategory(
    context: RadiologyServiceContext,
    id: string,
    expectedVersion: number
  ): Promise<RadiologyServiceCategoryResponseDto> {
    const existing = await this.repositoryFactory().findCategoryById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Radiology service category not found");
    this.ensureExpectedVersion(
      existing.version,
      expectedVersion,
      "Radiology service category version conflict"
    );
    return mapRadiologyServiceCategory(
      await this.repositoryFactory().reactivateCategory(
        context.hospitalId,
        id,
        expectedVersion,
        context.actorUserId
      )
    );
  }

  public async searchServices(
    context: RadiologyServiceContext,
    input: SearchRadiologyServicesDto
  ): Promise<PaginatedResponseDto<RadiologyServiceResponseDto>> {
    const result = await this.repositoryFactory().searchServices(context.hospitalId, input);
    return this.paginate(result, input.page, input.size, mapRadiologyService);
  }

  public async getService(
    context: RadiologyServiceContext,
    id: string
  ): Promise<RadiologyServiceResponseDto> {
    const identifier = id.trim();
    const service = await this.findServiceByIdentifier(context.hospitalId, identifier);
    if (!service) throw new NotFoundError("Radiology service not found");
    return mapRadiologyService(service);
  }

  public async createService(
    context: RadiologyServiceContext,
    input: CreateRadiologyServiceDto
  ): Promise<RadiologyServiceResponseDto> {
    await this.validateServiceReferences(context.hospitalId, input.categoryId, input.departmentId);
    await this.ensureUniqueService(context.hospitalId, input.serviceName);
    const service = await this.transactionRunner(async (client) => {
      const serviceNumber = await this.numberGenerator.generate(
        context.hospitalId,
        NUMBER_SEQUENCE_ENTITIES.RADIOLOGY_SERVICE,
        SERVICE_PREFIX,
        { client }
      );
      return this.repositoryFactory(client).createService({
        hospitalId: context.hospitalId,
        serviceNumber,
        ...this.toServiceData(input),
        createdBy: context.actorUserId
      });
    });
    return mapRadiologyService(service);
  }

  public async updateService(
    context: RadiologyServiceContext,
    id: string,
    input: UpdateRadiologyServiceDto
  ): Promise<RadiologyServiceResponseDto> {
    const existing = await this.repositoryFactory().findServiceById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Radiology service not found");
    this.ensureExpectedVersion(
      existing.version,
      input.expectedVersion,
      "Radiology service version conflict"
    );
    await this.validateServiceReferences(
      context.hospitalId,
      input.categoryId,
      input.departmentId ?? undefined
    );
    await this.ensureUniqueService(context.hospitalId, input.serviceName, id);
    const service = await this.repositoryFactory().updateService(
      context.hospitalId,
      id,
      input.expectedVersion,
      {
        ...this.toServiceData(input),
        updatedBy: context.actorUserId
      }
    );
    return mapRadiologyService(service);
  }

  public async deactivateService(
    context: RadiologyServiceContext,
    id: string,
    expectedVersion: number
  ): Promise<RadiologyServiceResponseDto> {
    const existing = await this.repositoryFactory().findServiceById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Radiology service not found");
    this.ensureExpectedVersion(
      existing.version,
      expectedVersion,
      "Radiology service version conflict"
    );
    return mapRadiologyService(
      await this.repositoryFactory().softDeleteService(
        context.hospitalId,
        id,
        expectedVersion,
        context.actorUserId
      )
    );
  }

  public async reactivateService(
    context: RadiologyServiceContext,
    id: string,
    expectedVersion: number
  ): Promise<RadiologyServiceResponseDto> {
    const existing = await this.repositoryFactory().findServiceById(context.hospitalId, id);
    if (!existing) throw new NotFoundError("Radiology service not found");
    this.ensureExpectedVersion(
      existing.version,
      expectedVersion,
      "Radiology service version conflict"
    );
    await this.validateServiceReferences(
      context.hospitalId,
      existing.categoryId,
      existing.departmentId
    );
    return mapRadiologyService(
      await this.repositoryFactory().reactivateService(
        context.hospitalId,
        id,
        expectedVersion,
        context.actorUserId
      )
    );
  }

  private async ensureUniqueCategory(
    hospitalId: string,
    businessCode?: string,
    name?: string,
    excludingId?: string
  ): Promise<void> {
    if (businessCode) {
      const duplicate = await this.repositoryFactory().findCategoryByBusinessCode(
        hospitalId,
        businessCode
      );
      if (duplicate && duplicate.id !== excludingId)
        throw new ConflictError("Radiology service category business code already exists");
    }
    if (name) {
      const duplicate = await this.repositoryFactory().findCategoryByName(hospitalId, name);
      if (duplicate && duplicate.id !== excludingId)
        throw new ConflictError("Radiology service category name already exists");
    }
  }

  private async ensureUniqueService(
    hospitalId: string,
    serviceName?: string,
    excludingId?: string
  ): Promise<void> {
    if (!serviceName) return;
    const duplicate = await this.repositoryFactory().findServiceByName(hospitalId, serviceName);
    if (duplicate && duplicate.id !== excludingId)
      throw new ConflictError("Radiology service name already exists");
  }

  private findServiceByIdentifier(hospitalId: string, identifier: string): Promise<unknown> {
    if (UUID_PATTERN.test(identifier)) {
      return this.repositoryFactory().findServiceById(hospitalId, identifier);
    }
    if (SERVICE_NUMBER_PATTERN.test(identifier)) {
      return this.repositoryFactory().findServiceByServiceNumber(hospitalId, identifier);
    }
    throw new ValidationError("Invalid radiology service identifier", [
      { field: "id", message: "Use a valid radiology service UUID or service number" }
    ]);
  }

  private async validateServiceReferences(
    hospitalId: string,
    categoryId?: string,
    departmentId?: string
  ): Promise<void> {
    if (categoryId) {
      const category = await this.repositoryFactory().findCategoryById(hospitalId, categoryId);
      if (!category) throw new NotFoundError("Radiology service category not found");
      if (!category.active)
        throw new BusinessRuleError("Inactive radiology service category cannot be used");
    }
    if (departmentId) {
      const department = await this.departments.findById(hospitalId, departmentId);
      if (!department) throw new NotFoundError("Department not found");
      if (!department.active) throw new BusinessRuleError("Inactive department cannot be used");
    }
  }

  private toServiceData(
    input: CreateRadiologyServiceDto | UpdateRadiologyServiceDto
  ): Record<string, unknown> {
    return {
      serviceName: input.serviceName,
      shortName: input.shortName,
      categoryId: input.categoryId,
      departmentId: input.departmentId,
      clinicalDescription: input.clinicalDescription,
      preparationInstructions: input.preparationInstructions,
      estimatedDurationMinutes: input.estimatedDurationMinutes,
      turnaroundTimeMinutes: input.turnaroundTimeMinutes,
      requiresContrast: input.requiresContrast,
      requiresFasting: input.requiresFasting,
      requiresConsent: input.requiresConsent,
      genderRestriction: input.genderRestriction,
      minAgeYears: input.minAgeYears,
      maxAgeYears: input.maxAgeYears,
      defaultPriority: input.defaultPriority,
      defaultNotes: input.defaultNotes,
      status: input.status,
      displayOrder: input.displayOrder,
      active: input.active
    };
  }

  private ensureExpectedVersion(
    currentVersion: number,
    expectedVersion: number,
    message: string
  ): void {
    if (currentVersion !== expectedVersion) throw new ConflictError(message);
  }

  private paginate<TRecord, TDto>(
    result: { readonly content: readonly TRecord[]; readonly totalElements: number },
    page: number,
    size: number,
    mapper: (record: TRecord) => TDto
  ): PaginatedResponseDto<TDto> {
    return {
      content: result.content.map(mapper),
      page,
      size,
      totalElements: result.totalElements,
      totalPages: Math.ceil(result.totalElements / size)
    };
  }
}

export const radiologyServiceMasterService = new RadiologyServiceMasterService();
