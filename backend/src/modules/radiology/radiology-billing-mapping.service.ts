import { BillingApprovalStatus, BillingCatalogStatus, type Prisma } from "@prisma/client";
import { AuditRepository } from "../audit/audit.repository";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import {
  resolveEnterpriseBillingMapping,
  type EnterpriseBillingMappingResult
} from "../billing/billing-configuration-mapping";
import type { RadiologyServiceContext } from "./radiology.types";
import type {
  RadiologyBillingMappingResponseDto,
  RadiologyBillingMappingResolutionQueryDto,
  UpsertRadiologyBillingMappingDto
} from "./radiology-billing-mapping.dto";
import {
  RadiologyBillingMappingRepository,
  RADIOLOGY_BILLING_MAPPING_CONFIGURATION_CODE
} from "./radiology-billing-mapping.repository";

interface RadiologyBillingMappingEntry {
  readonly configurationKey: string;
  readonly radiologyServiceNumber: string;
  readonly billingServiceId: string;
  readonly billingServiceVersionId: string;
  readonly serviceVersionId: string;
  readonly businessIdentifier: string;
  readonly status: "ACTIVE" | "INACTIVE";
  readonly effectiveFrom?: string | null;
  readonly effectiveTo?: string | null;
  readonly priority?: number;
}

interface RadiologyBillingMappingConfigurationValue {
  readonly mappings: readonly RadiologyBillingMappingEntry[];
}

interface BillingConfigurationRecord {
  readonly id: string;
  readonly configurationValue: Prisma.JsonValue;
  readonly status: string;
  readonly effectiveFrom: Date | null;
  readonly effectiveTo: Date | null;
  readonly version: number;
}

interface RadiologyServiceRecord {
  readonly serviceNumber: string;
  readonly serviceName: string;
  readonly active: boolean;
  readonly status: string;
}

interface BillingServiceVersionRecord {
  readonly id: string;
  readonly serviceId: string;
  readonly versionNumber: number;
  readonly effectiveFrom: Date;
  readonly effectiveTo: Date | null;
  readonly price: unknown;
  readonly unit: string;
  readonly approvalStatus: BillingApprovalStatus;
  readonly service: {
    readonly id: string;
    readonly serviceCode: string;
    readonly serviceName: string;
    readonly category: string;
    readonly status: BillingCatalogStatus;
    readonly hospitalId: string;
    readonly deletedAt: Date | null;
  };
  readonly tax: {
    readonly taxCode: string;
    readonly taxName: string;
    readonly rate: unknown;
  } | null;
  readonly discountRule: {
    readonly ruleCode: string;
    readonly ruleName: string;
    readonly authorizationLevel: string;
    readonly status: string;
  } | null;
}

type RepositoryFactory = () => RadiologyBillingMappingRepository;

export class RadiologyBillingMappingService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = () =>
      new RadiologyBillingMappingRepository(),
    private readonly auditRepository: Pick<AuditRepository, "create"> = new AuditRepository()
  ) {}

  public async getMapping(
    context: RadiologyServiceContext,
    radiologyServiceNumber: string,
    query: RadiologyBillingMappingResolutionQueryDto = {}
  ): Promise<RadiologyBillingMappingResponseDto> {
    const radiologyService = await this.findActiveRadiologyService(
      context.hospitalId,
      radiologyServiceNumber
    );
    const configuration = (await this.repositoryFactory().findBillingConfiguration(
      context.hospitalId
    )) as BillingConfigurationRecord | null;
    const asOf = this.resolveAsOf(query.asOf);
    if (!configuration) return this.pendingResponse(radiologyService, asOf);

    const mapping = this.tryResolveMapping(
      configuration.configurationValue,
      context.hospitalId,
      radiologyService.serviceNumber,
      asOf
    );
    if (!mapping) return this.pendingResponse(radiologyService, asOf);
    const serviceVersion = await this.findDisplayableBillingServiceVersion(
      context.hospitalId,
      mapping.serviceVersionId,
      asOf
    );
    if (!serviceVersion) {
      return {
        ...this.pendingResponse(radiologyService, asOf),
        configurationStatus: configuration.status,
        version: configuration.version
      };
    }
    return this.toResponse(
      radiologyService,
      configuration,
      this.findEntry(configuration.configurationValue, radiologyService.serviceNumber),
      serviceVersion,
      asOf
    );
  }

  public async upsertMapping(
    context: RadiologyServiceContext,
    radiologyServiceNumber: string,
    input: UpsertRadiologyBillingMappingDto
  ): Promise<RadiologyBillingMappingResponseDto> {
    const radiologyService = await this.findActiveRadiologyService(
      context.hospitalId,
      radiologyServiceNumber
    );
    const asOf = input.effectiveFrom ? new Date(input.effectiveFrom) : new Date();
    const serviceVersion = await this.requireValidBillingServiceVersion(
      context.hospitalId,
      input.billingServiceVersionId,
      asOf
    );
    const existing = (await this.repositoryFactory().findBillingConfiguration(
      context.hospitalId
    )) as BillingConfigurationRecord | null;
    if (existing && input.expectedVersion && existing.version !== input.expectedVersion) {
      throw new ConflictError("Radiology billing mapping configuration version conflict");
    }

    const oldValue = existing?.configurationValue ?? null;
    const nextValue = this.upsertConfigurationValue(existing?.configurationValue, {
      configurationKey: radiologyService.serviceNumber,
      radiologyServiceNumber: radiologyService.serviceNumber,
      billingServiceId: serviceVersion.service.id,
      billingServiceVersionId: serviceVersion.id,
      serviceVersionId: serviceVersion.id,
      businessIdentifier: serviceVersion.service.serviceCode,
      status: input.status ?? "ACTIVE",
      effectiveFrom: input.effectiveFrom
        ? toDateString(new Date(input.effectiveFrom))
        : toDateString(serviceVersion.effectiveFrom),
      effectiveTo:
        input.effectiveTo === undefined
          ? serviceVersion.effectiveTo
            ? toDateString(serviceVersion.effectiveTo)
            : null
          : input.effectiveTo
            ? toDateString(new Date(input.effectiveTo))
            : null,
      priority: 0
    });

    this.ensureNoDuplicateActiveMapping(nextValue.mappings, radiologyService.serviceNumber);

    const configuration = (
      existing
        ? this.requireUpdatedConfiguration(
            await this.repositoryFactory().updateBillingConfiguration(
              context.hospitalId,
              existing.id,
              existing.version,
              {
                actorUserId: context.actorUserId,
                configurationValue: nextValue as unknown as Prisma.InputJsonValue,
                effectiveFrom: input.effectiveFrom
                  ? new Date(input.effectiveFrom)
                  : existing.effectiveFrom,
                effectiveTo:
                  input.effectiveTo === undefined
                    ? existing.effectiveTo
                    : input.effectiveTo
                      ? new Date(input.effectiveTo)
                      : null
              }
            )
          )
        : await this.repositoryFactory().createBillingConfiguration({
            hospitalId: context.hospitalId,
            actorUserId: context.actorUserId,
            configurationValue: nextValue as unknown as Prisma.InputJsonValue,
            effectiveFrom: input.effectiveFrom ? new Date(input.effectiveFrom) : null,
            effectiveTo: input.effectiveTo ? new Date(input.effectiveTo) : null
          })
    ) as BillingConfigurationRecord;

    await this.recordAudit(
      context,
      "radiology.billing_mapping.upsert",
      radiologyService.serviceNumber,
      {
        oldValue,
        newValue: nextValue
      }
    );

    return this.toResponse(
      radiologyService,
      configuration,
      this.findEntry(nextValue, radiologyService.serviceNumber),
      serviceVersion,
      asOf
    );
  }

  public async deactivateMapping(
    context: RadiologyServiceContext,
    radiologyServiceNumber: string,
    expectedVersion: number
  ): Promise<RadiologyBillingMappingResponseDto> {
    const radiologyService = await this.findActiveRadiologyService(
      context.hospitalId,
      radiologyServiceNumber
    );
    const existing = (await this.repositoryFactory().findBillingConfiguration(
      context.hospitalId
    )) as BillingConfigurationRecord | null;
    if (!existing) return this.pendingResponse(radiologyService, new Date());
    if (existing.version !== expectedVersion)
      throw new ConflictError("Radiology billing mapping configuration version conflict");

    const entry = this.findEntry(existing.configurationValue, radiologyService.serviceNumber);
    if (!entry) return this.pendingResponse(radiologyService, new Date());

    const oldValue = existing.configurationValue;
    const nextValue = this.upsertConfigurationValue(existing.configurationValue, {
      ...entry,
      status: "INACTIVE"
    });
    const configuration = this.requireUpdatedConfiguration(
      await this.repositoryFactory().updateBillingConfiguration(
        context.hospitalId,
        existing.id,
        existing.version,
        {
          actorUserId: context.actorUserId,
          configurationValue: nextValue as unknown as Prisma.InputJsonValue,
          effectiveFrom: existing.effectiveFrom,
          effectiveTo: existing.effectiveTo
        }
      )
    );

    await this.recordAudit(
      context,
      "radiology.billing_mapping.deactivate",
      radiologyService.serviceNumber,
      {
        oldValue,
        newValue: nextValue
      }
    );

    return {
      ...this.pendingResponse(radiologyService, new Date()),
      configurationStatus: configuration.status,
      version: configuration.version
    };
  }

  private async findActiveRadiologyService(
    hospitalId: string,
    serviceNumber: string
  ): Promise<RadiologyServiceRecord> {
    const radiologyService = (await this.repositoryFactory().findRadiologyServiceByNumber(
      hospitalId,
      serviceNumber
    )) as RadiologyServiceRecord | null;
    if (!radiologyService) throw new NotFoundError("Radiology service not found");
    if (!radiologyService.active || radiologyService.status !== "ACTIVE") {
      throw new BusinessRuleError("Inactive radiology service cannot be mapped");
    }
    return radiologyService;
  }

  private async requireValidBillingServiceVersion(
    hospitalId: string,
    serviceVersionId: string,
    asOf: Date
  ): Promise<BillingServiceVersionRecord> {
    const serviceVersion = (await this.repositoryFactory().findBillingServiceVersion(
      hospitalId,
      serviceVersionId
    )) as BillingServiceVersionRecord | null;
    if (!serviceVersion) throw new NotFoundError("Billing service version not found");
    if (serviceVersion.service.hospitalId !== hospitalId || serviceVersion.service.deletedAt) {
      throw new BusinessRuleError("Billing service version is not valid for this hospital");
    }
    if (serviceVersion.service.status !== BillingCatalogStatus.ACTIVE) {
      throw new BusinessRuleError("Active billing service is required");
    }
    if (serviceVersion.approvalStatus !== BillingApprovalStatus.APPROVED) {
      throw new BusinessRuleError("Approved billing service version is required");
    }
    if (
      serviceVersion.effectiveFrom > asOf ||
      (serviceVersion.effectiveTo && serviceVersion.effectiveTo < asOf)
    ) {
      throw new BusinessRuleError("Effective billing service version is required");
    }
    if (!Number.isFinite(Number(serviceVersion.price)) || Number(serviceVersion.price) < 0) {
      throw new BusinessRuleError("Valid billing service version price is required");
    }
    return serviceVersion;
  }

  private async findDisplayableBillingServiceVersion(
    hospitalId: string,
    serviceVersionId: string,
    asOf: Date
  ): Promise<BillingServiceVersionRecord | null> {
    try {
      return await this.requireValidBillingServiceVersion(hospitalId, serviceVersionId, asOf);
    } catch (error) {
      if (
        error instanceof BusinessRuleError &&
        error.message === "Active billing service is required"
      ) {
        return null;
      }
      throw error;
    }
  }

  private tryResolveMapping(
    configurationValue: Prisma.JsonValue,
    hospitalId: string,
    radiologyServiceNumber: string,
    asOf: Date
  ): EnterpriseBillingMappingResult | undefined {
    try {
      return resolveEnterpriseBillingMapping(configurationValue, {
        hospitalId,
        configurationKey: radiologyServiceNumber,
        asOf
      });
    } catch (error) {
      if (error instanceof BusinessRuleError) {
        if (error.message.toLowerCase().includes("duplicate active")) {
          throw new ConflictError("Ambiguous radiology billing mapping configuration");
        }
        return undefined;
      }
      throw error;
    }
  }

  private upsertConfigurationValue(
    current: Prisma.JsonValue | null | undefined,
    entry: RadiologyBillingMappingEntry
  ): RadiologyBillingMappingConfigurationValue {
    const mappings = this.readMappings(current).filter(
      (mapping) =>
        mapping.radiologyServiceNumber.toUpperCase() !== entry.radiologyServiceNumber.toUpperCase()
    );
    return { mappings: [...mappings, entry] };
  }

  private readMappings(
    value: Prisma.JsonValue | null | undefined
  ): readonly RadiologyBillingMappingEntry[] {
    if (!value || typeof value !== "object" || Array.isArray(value)) return [];
    const mappings = (value as { readonly mappings?: unknown }).mappings;
    if (!Array.isArray(mappings)) return [];
    return mappings.filter(isRadiologyBillingMappingEntry);
  }

  private findEntry(
    value: Prisma.JsonValue | RadiologyBillingMappingConfigurationValue,
    serviceNumber: string
  ): RadiologyBillingMappingEntry | undefined {
    return this.readMappings(value as Prisma.JsonValue).find(
      (mapping) => mapping.radiologyServiceNumber.toUpperCase() === serviceNumber.toUpperCase()
    );
  }

  private ensureNoDuplicateActiveMapping(
    mappings: readonly RadiologyBillingMappingEntry[],
    serviceNumber: string
  ): void {
    const active = mappings.filter(
      (mapping) =>
        mapping.status === "ACTIVE" &&
        mapping.radiologyServiceNumber.toUpperCase() === serviceNumber.toUpperCase()
    );
    if (active.length > 1)
      throw new ConflictError("Duplicate active radiology billing mapping configuration");
  }

  private pendingResponse(
    radiologyService: RadiologyServiceRecord,
    asOf: Date
  ): RadiologyBillingMappingResponseDto {
    return {
      radiologyServiceNumber: radiologyService.serviceNumber,
      radiologyServiceName: radiologyService.serviceName,
      billingServiceCode: "",
      billingServiceName: "",
      billingServiceVersion: "",
      status: "PENDING_CONFIGURATION",
      effectiveFrom: null,
      effectiveTo: null,
      price: null,
      amount: null,
      currencyCode: "INR",
      unit: null,
      billingServiceVersionNumber: null,
      asOf: asOf.toISOString(),
      resolvedAt: new Date().toISOString(),
      tax: null,
      discountRule: null,
      configurationStatus: "PENDING_CONFIGURATION",
      mappingState: "PENDING_CONFIGURATION",
      resolutionStatus: "PENDING_CONFIGURATION",
      version: 0
    };
  }

  private requireUpdatedConfiguration(value: unknown): BillingConfigurationRecord {
    if (!value) throw new ConflictError("Radiology billing mapping configuration version conflict");
    return value as BillingConfigurationRecord;
  }

  private toResponse(
    radiologyService: RadiologyServiceRecord,
    configuration: BillingConfigurationRecord,
    mapping: RadiologyBillingMappingEntry | undefined,
    serviceVersion: BillingServiceVersionRecord,
    asOf: Date
  ): RadiologyBillingMappingResponseDto {
    const price = Number(serviceVersion.price);
    return {
      radiologyServiceNumber: radiologyService.serviceNumber,
      radiologyServiceName: radiologyService.serviceName,
      billingServiceCode: serviceVersion.service.serviceCode,
      billingServiceName: serviceVersion.service.serviceName,
      billingServiceVersion: `v${String(serviceVersion.versionNumber)}`,
      status: mapping?.status ?? "ACTIVE",
      effectiveFrom: mapping?.effectiveFrom ?? toDateString(serviceVersion.effectiveFrom),
      effectiveTo:
        mapping?.effectiveTo ??
        (serviceVersion.effectiveTo ? toDateString(serviceVersion.effectiveTo) : null),
      price,
      amount: price,
      currencyCode: "INR",
      unit: serviceVersion.unit,
      billingServiceVersionNumber: serviceVersion.versionNumber,
      asOf: asOf.toISOString(),
      resolvedAt: new Date().toISOString(),
      tax: serviceVersion.tax
        ? {
            taxCode: serviceVersion.tax.taxCode,
            taxName: serviceVersion.tax.taxName,
            rate: Number(serviceVersion.tax.rate)
          }
        : null,
      discountRule: serviceVersion.discountRule
        ? {
            ruleCode: serviceVersion.discountRule.ruleCode,
            ruleName: serviceVersion.discountRule.ruleName,
            authorizationLevel: serviceVersion.discountRule.authorizationLevel,
            status: serviceVersion.discountRule.status
          }
        : null,
      configurationStatus: configuration.status,
      mappingState: "CONFIGURED",
      resolutionStatus: "RESOLVED",
      version: configuration.version
    };
  }

  private resolveAsOf(value: string | Date | undefined): Date {
    if (!value) return new Date();
    const asOf = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(asOf.getTime())) {
      throw new BusinessRuleError("Valid asOf timestamp is required");
    }
    return asOf;
  }

  private async recordAudit(
    context: RadiologyServiceContext,
    action: string,
    resourceId: string,
    metadata: Record<string, unknown>
  ): Promise<void> {
    await this.auditRepository.create({
      actorUserId: context.actorUserId,
      hospitalId: context.hospitalId,
      requestId: context.requestId,
      correlationId: context.correlationId,
      action,
      resourceType: "radiology_billing_mapping",
      metadata: {
        configurationCode: RADIOLOGY_BILLING_MAPPING_CONFIGURATION_CODE,
        radiologyServiceNumber: resourceId,
        ...metadata
      }
    });
  }
}

function isRadiologyBillingMappingEntry(value: unknown): value is RadiologyBillingMappingEntry {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.radiologyServiceNumber === "string" &&
    typeof record.configurationKey === "string" &&
    typeof (record.serviceVersionId ?? record.billingServiceVersionId) === "string" &&
    (record.status === "ACTIVE" || record.status === "INACTIVE")
  );
}

function toDateString(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export const radiologyBillingMappingService = new RadiologyBillingMappingService();
