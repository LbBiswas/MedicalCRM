import { BillingApprovalStatus, BillingCatalogStatus, Prisma } from "@prisma/client";
import { AuditRepository } from "../audit/audit.repository";
import { runInTransaction, type TransactionClient } from "../../database/transaction";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import { createPaginatedDto } from "../../shared/utils/pagination";
import type {
  BillingServiceDetailDto,
  BillingServicePendingApprovalSummaryDto,
  BillingServiceVersionManagementDto,
  CreateBillingServiceDto,
  CreateBillingServiceVersionDto,
  PaginatedBillingServicesDto,
  SearchBillingServicesDto,
  UpdateBillingServiceDto
} from "./catalog-management.dto";
import {
  mapBillingServiceManagement,
  mapBillingServiceVersionManagement
} from "./catalog-management.mapper";
import { PrismaBillingCatalogManagementRepository } from "./catalog-management.repository";
import type { BillingCatalogManagementRepository } from "./catalog-management.repository.interface";
import type { BillingCatalogManagementServiceContext } from "./catalog-management.types";

type RepositoryFactory = (client?: TransactionClient) => BillingCatalogManagementRepository;
type TransactionRunner = <TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
) => Promise<TResult>;

export class BillingCatalogManagementService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = (client?: TransactionClient) =>
      new PrismaBillingCatalogManagementRepository(client),
    private readonly transactionRunner: TransactionRunner = runInTransaction
  ) {}

  public async searchServices(
    context: BillingCatalogManagementServiceContext,
    input: SearchBillingServicesDto
  ): Promise<PaginatedBillingServicesDto> {
    this.ensureContext(context);
    const result = await this.repositoryFactory().searchServices({
      hospitalId: context.hospitalId,
      search: input.search,
      category: input.category,
      status: input.status,
      page: input.page,
      size: input.size,
      sortBy: input.sortBy,
      sortDirection: input.sortDirection
    });
    return createPaginatedDto(
      result.content.map(mapBillingServiceManagement),
      input.page,
      input.size,
      result.totalElements
    );
  }

  public async getService(
    context: BillingCatalogManagementServiceContext,
    serviceCode: string
  ): Promise<BillingServiceDetailDto> {
    this.ensureContext(context);
    const service = await this.repositoryFactory().findServiceByCode(
      context.hospitalId,
      serviceCode
    );
    if (!service) throw new NotFoundError("Billing service not found");
    return {
      ...mapBillingServiceManagement(service),
      versions: service.versions.map(mapBillingServiceVersionManagement)
    };
  }

  public async getPendingApprovalSummary(
    context: BillingCatalogManagementServiceContext,
    categories: readonly string[]
  ): Promise<BillingServicePendingApprovalSummaryDto> {
    this.ensureContext(context);
    const normalizedCategories = [...new Set(categories.map((category) => category.trim().toUpperCase()).filter(Boolean))];
    const counts = await this.repositoryFactory().countPendingVersionsByCategory({
      hospitalId: context.hospitalId,
      categories: normalizedCategories
    });
    const countByCategory = new Map(counts.map((item) => [item.category, item.count]));
    return {
      items: normalizedCategories.map((category) => ({
        category,
        pendingApprovalCount: countByCategory.get(category) ?? 0
      }))
    };
  }

  public async createService(
    context: BillingCatalogManagementServiceContext,
    input: CreateBillingServiceDto
  ): Promise<BillingServiceDetailDto> {
    this.ensureContext(context);
    try {
      const service = await this.transactionRunner(async (client) => {
        const repository = this.repositoryFactory(client);
        const existing = await repository.findServiceByCode(context.hospitalId, input.serviceCode);
        if (existing) throw new ConflictError("Billing service code already exists");
        const created = await repository.createService({
          hospital: { connect: { id: context.hospitalId } },
          serviceCode: input.serviceCode,
          serviceName: input.serviceName,
          category: input.category,
          status: BillingCatalogStatus.DRAFT,
          createdBy: context.actorUserId,
          updatedBy: context.actorUserId
        });
        await new AuditRepository(client).create({
          actorUserId: context.actorUserId,
          hospitalId: context.hospitalId,
          action: "billing.catalog.service.created",
          resourceType: "billing_service",
          resourceId: created.id,
          metadata: {
            serviceCode: created.serviceCode,
            serviceName: created.serviceName,
            category: created.category,
            status: created.status
          }
        });
        return created;
      });
      return {
        ...mapBillingServiceManagement(service),
        versions: service.versions.map(mapBillingServiceVersionManagement)
      };
    } catch (error) {
      this.rethrowPrismaConflict(error, "Billing service code already exists");
      throw error;
    }
  }

  public async updateService(
    context: BillingCatalogManagementServiceContext,
    serviceCode: string,
    input: UpdateBillingServiceDto
  ): Promise<BillingServiceDetailDto> {
    this.ensureContext(context);
    const service = await this.transactionRunner(async (client) => {
      const repository = this.repositoryFactory(client);
      const existing = await repository.findServiceByCode(context.hospitalId, serviceCode);
      if (!existing) throw new NotFoundError("Billing service not found");
      const updated = await repository.updateService(context.hospitalId, serviceCode, {
        serviceName: input.serviceName,
        category: input.category,
        updatedBy: context.actorUserId,
        version: { increment: 1 }
      });
      await new AuditRepository(client).create({
        actorUserId: context.actorUserId,
        hospitalId: context.hospitalId,
        action: "billing.catalog.service.updated",
        resourceType: "billing_service",
        resourceId: updated.id,
        metadata: {
          serviceCode: updated.serviceCode,
          before: {
            serviceName: existing.serviceName,
            category: existing.category
          },
          after: {
            serviceName: updated.serviceName,
            category: updated.category
          }
        }
      });
      return updated;
    });
    return {
      ...mapBillingServiceManagement(service),
      versions: service.versions.map(mapBillingServiceVersionManagement)
    };
  }

  public async createVersion(
    context: BillingCatalogManagementServiceContext,
    serviceCode: string,
    input: CreateBillingServiceVersionDto
  ): Promise<BillingServiceVersionManagementDto> {
    this.ensureContext(context);
    try {
      const version = await this.transactionRunner(async (client) => {
        const repository = this.repositoryFactory(client);
        const service = await repository.findServiceByCode(context.hospitalId, serviceCode);
        if (!service) throw new NotFoundError("Billing service not found");
        const versionNumber = await repository.nextVersionNumber(service.id);
        const created = await repository.createVersion({
          service: { connect: { id: service.id } },
          versionNumber,
          price: new Prisma.Decimal(input.price),
          unit: input.unit,
          effectiveFrom: new Date(input.effectiveFrom),
          effectiveTo: input.effectiveTo ? new Date(input.effectiveTo) : null,
          approvalStatus: BillingApprovalStatus.DRAFT,
          createdBy: context.actorUserId,
          updatedBy: context.actorUserId
        });
        await new AuditRepository(client).create({
          actorUserId: context.actorUserId,
          hospitalId: context.hospitalId,
          action: "billing.catalog.service_version.created",
          resourceType: "billing_service_version",
          resourceId: created.id,
          metadata: {
            serviceCode: service.serviceCode,
            versionNumber: created.versionNumber,
            price: Number(created.price),
            unit: created.unit,
            approvalStatus: created.approvalStatus,
            effectiveFrom: created.effectiveFrom.toISOString(),
            effectiveTo: created.effectiveTo?.toISOString() ?? null
          }
        });
        return created;
      });
      return mapBillingServiceVersionManagement(version);
    } catch (error) {
      this.rethrowPrismaConflict(error, "Billing service version already exists");
      throw error;
    }
  }

  public async submitVersion(
    context: BillingCatalogManagementServiceContext,
    serviceCode: string,
    versionNumber: number
  ): Promise<BillingServiceVersionManagementDto> {
    return this.transitionVersion(context, serviceCode, versionNumber, {
      expectedStatus: BillingApprovalStatus.DRAFT,
      nextStatus: BillingApprovalStatus.PENDING,
      auditAction: "billing.catalog.service_version.submitted"
    });
  }

  public async approveVersion(
    context: BillingCatalogManagementServiceContext,
    serviceCode: string,
    versionNumber: number
  ): Promise<BillingServiceVersionManagementDto> {
    this.ensureContext(context);
    const version = await this.transactionRunner(async (client) => {
      const repository = this.repositoryFactory(client);
      const existing = await this.findVersion(
        repository,
        context.hospitalId,
        serviceCode,
        versionNumber
      );
      if (existing.approvalStatus !== BillingApprovalStatus.PENDING) {
        throw new BusinessRuleError("Only pending billing service versions can be approved");
      }
      if (existing.createdBy === context.actorUserId) {
        throw new BusinessRuleError(
          "Billing service version creator cannot approve their own submission"
        );
      }
      await this.ensureNoApprovedOverlap(repository, existing);
      const updated = await repository.updateVersion(existing.id, {
        approvalStatus: BillingApprovalStatus.APPROVED,
        updatedBy: context.actorUserId,
        version: { increment: 1 }
      });
      await this.auditVersionLifecycle(
        client,
        context,
        "billing.catalog.service_version.approved",
        existing.service.serviceCode,
        updated
      );
      return updated;
    });
    return mapBillingServiceVersionManagement(version);
  }

  public async rejectVersion(
    context: BillingCatalogManagementServiceContext,
    serviceCode: string,
    versionNumber: number,
    input: { readonly reason: string }
  ): Promise<BillingServiceVersionManagementDto> {
    this.ensureContext(context);
    const version = await this.transactionRunner(async (client) => {
      const repository = this.repositoryFactory(client);
      const existing = await this.findVersion(
        repository,
        context.hospitalId,
        serviceCode,
        versionNumber
      );
      if (existing.approvalStatus !== BillingApprovalStatus.PENDING) {
        throw new BusinessRuleError("Only pending billing service versions can be rejected");
      }
      const updated = await repository.updateVersion(existing.id, {
        approvalStatus: BillingApprovalStatus.REJECTED,
        updatedBy: context.actorUserId,
        version: { increment: 1 }
      });
      await this.auditVersionLifecycle(
        client,
        context,
        "billing.catalog.service_version.rejected",
        existing.service.serviceCode,
        updated,
        {
          reason: input.reason
        }
      );
      return updated;
    });
    return mapBillingServiceVersionManagement(version);
  }

  public async activateVersion(
    context: BillingCatalogManagementServiceContext,
    serviceCode: string,
    versionNumber: number
  ): Promise<BillingServiceVersionManagementDto> {
    this.ensureContext(context);
    const version = await this.transactionRunner(async (client) => {
      const repository = this.repositoryFactory(client);
      const existing = await this.findVersion(
        repository,
        context.hospitalId,
        serviceCode,
        versionNumber
      );
      if (existing.approvalStatus !== BillingApprovalStatus.APPROVED) {
        throw new BusinessRuleError("Only approved billing service versions can be activated");
      }
      await this.ensureNoApprovedOverlap(repository, existing);
      const updated = await repository.updateVersion(existing.id, {
        updatedBy: context.actorUserId,
        version: { increment: 1 }
      });
      await repository.updateService(context.hospitalId, existing.service.serviceCode, {
        status: BillingCatalogStatus.ACTIVE,
        updatedBy: context.actorUserId,
        version: { increment: 1 }
      });
      await this.auditVersionLifecycle(
        client,
        context,
        "billing.catalog.service_version.activated",
        existing.service.serviceCode,
        updated,
        {
          serviceStatus: BillingCatalogStatus.ACTIVE
        }
      );
      return updated;
    });
    return mapBillingServiceVersionManagement(version);
  }

  public async deactivateVersion(
    context: BillingCatalogManagementServiceContext,
    serviceCode: string,
    versionNumber: number
  ): Promise<BillingServiceVersionManagementDto> {
    this.ensureContext(context);
    const version = await this.transactionRunner(async (client) => {
      const repository = this.repositoryFactory(client);
      const existing = await this.findVersion(
        repository,
        context.hospitalId,
        serviceCode,
        versionNumber
      );
      if (existing.approvalStatus !== BillingApprovalStatus.APPROVED) {
        throw new BusinessRuleError("Only approved billing service versions can be deactivated");
      }
      if (existing.service.status !== BillingCatalogStatus.ACTIVE) {
        throw new BusinessRuleError("Billing service is not active");
      }
      const updated = await repository.updateVersion(existing.id, {
        updatedBy: context.actorUserId,
        version: { increment: 1 }
      });
      await repository.updateService(context.hospitalId, existing.service.serviceCode, {
        status: BillingCatalogStatus.INACTIVE,
        updatedBy: context.actorUserId,
        version: { increment: 1 }
      });
      await this.auditVersionLifecycle(
        client,
        context,
        "billing.catalog.service_version.deactivated",
        existing.service.serviceCode,
        updated,
        {
          serviceStatus: BillingCatalogStatus.INACTIVE
        }
      );
      return updated;
    });
    return mapBillingServiceVersionManagement(version);
  }

  private async transitionVersion(
    context: BillingCatalogManagementServiceContext,
    serviceCode: string,
    versionNumber: number,
    input: {
      readonly expectedStatus: BillingApprovalStatus;
      readonly nextStatus: BillingApprovalStatus;
      readonly auditAction: string;
    }
  ): Promise<BillingServiceVersionManagementDto> {
    this.ensureContext(context);
    const version = await this.transactionRunner(async (client) => {
      const repository = this.repositoryFactory(client);
      const existing = await this.findVersion(
        repository,
        context.hospitalId,
        serviceCode,
        versionNumber
      );
      if (existing.approvalStatus !== input.expectedStatus) {
        throw new BusinessRuleError(
          `Only ${input.expectedStatus.toLowerCase()} billing service versions can be submitted`
        );
      }
      const updated = await repository.updateVersion(existing.id, {
        approvalStatus: input.nextStatus,
        updatedBy: context.actorUserId,
        version: { increment: 1 }
      });
      await this.auditVersionLifecycle(
        client,
        context,
        input.auditAction,
        existing.service.serviceCode,
        updated
      );
      return updated;
    });
    return mapBillingServiceVersionManagement(version);
  }

  private async findVersion(
    repository: BillingCatalogManagementRepository,
    hospitalId: string,
    serviceCode: string,
    versionNumber: number
  ) {
    const version = await repository.findVersionByServiceCode(
      hospitalId,
      serviceCode,
      versionNumber
    );
    if (!version) throw new NotFoundError("Billing service version not found");
    return version;
  }

  private async ensureNoApprovedOverlap(
    repository: BillingCatalogManagementRepository,
    version: Awaited<ReturnType<BillingCatalogManagementService["findVersion"]>>
  ): Promise<void> {
    const overlap = await repository.findOverlappingApprovedVersion({
      serviceId: version.serviceId,
      excludeVersionId: version.id,
      effectiveFrom: version.effectiveFrom,
      effectiveTo: version.effectiveTo
    });
    if (overlap) {
      throw new ConflictError(
        "Approved billing service version effective period overlaps an existing approved version"
      );
    }
  }

  private async auditVersionLifecycle(
    client: TransactionClient,
    context: BillingCatalogManagementServiceContext,
    action: string,
    serviceCode: string,
    version: {
      readonly id: string;
      readonly versionNumber: number;
      readonly approvalStatus: BillingApprovalStatus;
    },
    metadata: Record<string, unknown> = {}
  ): Promise<void> {
    await new AuditRepository(client).create({
      actorUserId: context.actorUserId,
      hospitalId: context.hospitalId,
      action,
      resourceType: "billing_service_version",
      resourceId: version.id,
      metadata: {
        serviceCode,
        versionNumber: version.versionNumber,
        approvalStatus: version.approvalStatus,
        ...metadata
      }
    });
  }

  private ensureContext(context: BillingCatalogManagementServiceContext): void {
    if (!context.hospitalId) throw new BusinessRuleError("Hospital context is required");
    if (!context.actorUserId) throw new BusinessRuleError("Actor context is required");
  }

  private rethrowPrismaConflict(error: unknown, message: string): void {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new ConflictError(message);
    }
  }
}

export const billingCatalogManagementService = new BillingCatalogManagementService();
