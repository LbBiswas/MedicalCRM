import {
  BillingApprovalStatus,
  BillingCatalogStatus,
  type Prisma
} from "@prisma/client";
import { AuditRepository } from "../audit/audit.repository";
import { resolveEnterpriseBillingMapping } from "../billing/billing-configuration-mapping";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../shared/errors/app-error";
import type {
  LaboratoryBillingMappingPreviewDto,
  LaboratoryBillingMappingResponseDto,
  UpsertLaboratoryBillingMappingDto
} from "./laboratory-billing-mapping.dto";
import { LaboratoryBillingMappingRepository } from "./laboratory-billing-mapping.repository";
import type { LaboratoryServiceContext } from "./laboratory.types";

interface BillingConfigurationRecord {
  readonly id: string;
  readonly configurationValue: Prisma.JsonValue;
  readonly status: string;
  readonly effectiveFrom: Date | null;
  readonly effectiveTo: Date | null;
  readonly version: number;
}

interface LabTestRecord {
  readonly id: string;
  readonly testCode: string;
  readonly name: string;
  readonly active: boolean;
  readonly departmentId: string | null;
}

interface BillingServiceVersionRecord {
  readonly id: string;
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
  readonly tax: { readonly taxCode: string; readonly taxName: string; readonly rate: unknown } | null;
  readonly discountRule: {
    readonly ruleCode: string;
    readonly ruleName: string;
    readonly authorizationLevel: string;
    readonly status: string;
  } | null;
}

interface LaboratoryBillingMappingEntry {
  readonly configurationKey: string;
  readonly labTestCode: string;
  readonly billingServiceId?: string;
  readonly billingServiceVersionId: string;
  readonly serviceVersionId: string;
  readonly businessIdentifier?: string;
  readonly status: "ACTIVE" | "INACTIVE";
  readonly effectiveFrom?: string | null;
  readonly effectiveTo?: string | null;
  readonly priority?: number;
}

interface LaboratoryBillingMappingConfigurationValue {
  readonly mappings: readonly LaboratoryBillingMappingEntry[];
}

type RepositoryFactory = () => LaboratoryBillingMappingRepository;

export class LaboratoryBillingMappingService {
  public constructor(
    private readonly repositoryFactory: RepositoryFactory = () => new LaboratoryBillingMappingRepository(),
    private readonly auditRepository: Pick<AuditRepository, "create"> = new AuditRepository()
  ) {}

  public async getMapping(
    context: LaboratoryServiceContext,
    testCode: string,
    query: { readonly asOf?: string | Date }
  ): Promise<LaboratoryBillingMappingResponseDto> {
    const labTest = await this.findActiveLabTest(context.hospitalId, testCode);
    const configuration = await this.repositoryFactory().findBillingConfiguration(context.hospitalId) as BillingConfigurationRecord | null;
    const asOf = this.resolveAsOf(query.asOf);
    if (!configuration) return this.pendingResponse(labTest, asOf);

    const mapping = this.tryResolveMapping(configuration.configurationValue, context.hospitalId, labTest.testCode, asOf);
    if (!mapping) {
      return {
        ...this.pendingResponse(labTest, asOf),
        configurationStatus: configuration.status,
        version: configuration.version
      };
    }

    const serviceVersion = await this.findDisplayableBillingServiceVersion(context.hospitalId, mapping.serviceVersionId, asOf);
    if (!serviceVersion) {
      return {
        ...this.pendingResponse(labTest, asOf),
        configurationStatus: configuration.status,
        version: configuration.version
      };
    }

    return this.toResponse(labTest, configuration, this.findEntry(configuration.configurationValue, labTest.testCode), serviceVersion, asOf);
  }

  public async previewMapping(
    context: LaboratoryServiceContext,
    testCode: string,
    input: LaboratoryBillingMappingPreviewDto
  ): Promise<LaboratoryBillingMappingResponseDto> {
    const labTest = await this.findActiveLabTest(context.hospitalId, testCode);
    const asOf = input.effectiveFrom ? new Date(input.effectiveFrom) : new Date();
    const serviceVersion = await this.requireValidBillingServiceVersion(context.hospitalId, input.billingServiceVersionId, asOf);
    return this.toResponse(labTest, null, undefined, serviceVersion, asOf);
  }

  public async upsertMapping(
    context: LaboratoryServiceContext,
    testCode: string,
    input: UpsertLaboratoryBillingMappingDto
  ): Promise<LaboratoryBillingMappingResponseDto> {
    const labTest = await this.findActiveLabTest(context.hospitalId, testCode);
    const asOf = input.effectiveFrom ? new Date(input.effectiveFrom) : new Date();
    const serviceVersion = await this.requireValidBillingServiceVersion(context.hospitalId, input.billingServiceVersionId, asOf);
    const existing = await this.repositoryFactory().findBillingConfiguration(context.hospitalId) as BillingConfigurationRecord | null;
    if (existing && input.expectedVersion && existing.version !== input.expectedVersion) {
      throw new ConflictError("Laboratory billing mapping configuration version conflict");
    }

    const oldValue = existing?.configurationValue ?? null;
    const nextValue = this.upsertConfigurationValue(existing?.configurationValue, {
      configurationKey: labTest.testCode,
      labTestCode: labTest.testCode,
      billingServiceId: serviceVersion.service.id,
      billingServiceVersionId: serviceVersion.id,
      serviceVersionId: serviceVersion.id,
      businessIdentifier: serviceVersion.service.serviceCode,
      status: input.status ?? "ACTIVE",
      effectiveFrom: input.effectiveFrom ? toDateString(new Date(input.effectiveFrom)) : toDateString(serviceVersion.effectiveFrom),
      effectiveTo: input.effectiveTo === undefined
        ? (serviceVersion.effectiveTo ? toDateString(serviceVersion.effectiveTo) : null)
        : (input.effectiveTo ? toDateString(new Date(input.effectiveTo)) : null),
      priority: 0
    });

    this.ensureNoDuplicateActiveMapping(nextValue.mappings, labTest.testCode);

    const configuration = (existing
      ? this.requireUpdatedConfiguration(await this.repositoryFactory().updateBillingConfiguration(
          context.hospitalId,
          existing.id,
          existing.version,
          {
            actorUserId: context.actorUserId,
            configurationValue: nextValue as unknown as Prisma.InputJsonValue,
            effectiveFrom: input.effectiveFrom ? new Date(input.effectiveFrom) : existing.effectiveFrom,
            effectiveTo: input.effectiveTo === undefined ? existing.effectiveTo : input.effectiveTo ? new Date(input.effectiveTo) : null
          }
        ))
      : await this.repositoryFactory().createBillingConfiguration({
          hospitalId: context.hospitalId,
          actorUserId: context.actorUserId,
          configurationValue: nextValue as unknown as Prisma.InputJsonValue,
          effectiveFrom: input.effectiveFrom ? new Date(input.effectiveFrom) : null,
          effectiveTo: input.effectiveTo ? new Date(input.effectiveTo) : null
        })) as BillingConfigurationRecord;

    await this.recordAudit(context, existing ? "laboratory.billing_mapping.updated" : "laboratory.billing_mapping.created", labTest, {
      oldValue,
      newValue: nextValue
    });

    return this.toResponse(labTest, configuration, this.findEntry(nextValue, labTest.testCode), serviceVersion, asOf);
  }

  public async deactivateMapping(
    context: LaboratoryServiceContext,
    testCode: string,
    expectedVersion: number
  ): Promise<LaboratoryBillingMappingResponseDto> {
    const labTest = await this.findActiveLabTest(context.hospitalId, testCode);
    const existing = await this.repositoryFactory().findBillingConfiguration(context.hospitalId) as BillingConfigurationRecord | null;
    if (!existing) return this.pendingResponse(labTest, new Date());
    if (existing.version !== expectedVersion) throw new ConflictError("Laboratory billing mapping configuration version conflict");

    const entry = this.findEntry(existing.configurationValue, labTest.testCode);
    if (!entry) return this.pendingResponse(labTest, new Date());

    const oldValue = existing.configurationValue;
    const nextValue = this.upsertConfigurationValue(existing.configurationValue, { ...entry, status: "INACTIVE" });
    const configuration = this.requireUpdatedConfiguration(await this.repositoryFactory().updateBillingConfiguration(
      context.hospitalId,
      existing.id,
      existing.version,
      {
        actorUserId: context.actorUserId,
        configurationValue: nextValue as unknown as Prisma.InputJsonValue,
        effectiveFrom: existing.effectiveFrom,
        effectiveTo: existing.effectiveTo
      }
    ));

    await this.recordAudit(context, "laboratory.billing_mapping.deactivated", labTest, {
      oldValue,
      newValue: nextValue
    });

    return {
      ...this.pendingResponse(labTest, new Date()),
      configurationStatus: configuration.status,
      version: configuration.version
    };
  }

  private async findActiveLabTest(hospitalId: string, testCode: string): Promise<LabTestRecord> {
    const labTest = await this.repositoryFactory().findLabTestByCode(hospitalId, testCode) as LabTestRecord | null;
    if (!labTest) throw new NotFoundError("Lab test not found");
    if (!labTest.active) throw new BusinessRuleError("Inactive lab test cannot be mapped");
    return labTest;
  }

  private async requireValidBillingServiceVersion(
    hospitalId: string,
    serviceVersionId: string,
    asOf: Date
  ): Promise<BillingServiceVersionRecord> {
    const serviceVersion = await this.repositoryFactory().findBillingServiceVersion(hospitalId, serviceVersionId) as BillingServiceVersionRecord | null;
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
    if (serviceVersion.effectiveFrom > asOf || (serviceVersion.effectiveTo && serviceVersion.effectiveTo < asOf)) {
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
      if (error instanceof BusinessRuleError || error instanceof NotFoundError) return null;
      throw error;
    }
  }

  private tryResolveMapping(
    configurationValue: Prisma.JsonValue,
    hospitalId: string,
    testCode: string,
    asOf: Date
  ): ReturnType<typeof resolveEnterpriseBillingMapping> | undefined {
    try {
      return resolveEnterpriseBillingMapping(configurationValue, {
        hospitalId,
        configurationKey: testCode,
        asOf
      });
    } catch (error) {
      if (error instanceof BusinessRuleError) {
        if (error.message.toLowerCase().includes("duplicate active")) {
          throw new ConflictError("Ambiguous laboratory billing mapping configuration");
        }
        return undefined;
      }
      throw error;
    }
  }

  private upsertConfigurationValue(
    current: Prisma.JsonValue | null | undefined,
    entry: LaboratoryBillingMappingEntry
  ): LaboratoryBillingMappingConfigurationValue {
    const mappings = this.readMappings(current).filter(
      (mapping) => mapping.labTestCode.toUpperCase() !== entry.labTestCode.toUpperCase()
    );
    return { mappings: [...mappings, entry] };
  }

  private readMappings(value: Prisma.JsonValue | null | undefined): readonly LaboratoryBillingMappingEntry[] {
    if (!value || typeof value !== "object" || Array.isArray(value)) return [];
    const mappings = (value as { readonly mappings?: unknown }).mappings;
    if (!Array.isArray(mappings)) return [];
    return mappings.filter(isLaboratoryBillingMappingEntry);
  }

  private findEntry(
    value: Prisma.JsonValue | LaboratoryBillingMappingConfigurationValue,
    testCode: string
  ): LaboratoryBillingMappingEntry | undefined {
    return this.readMappings(value as Prisma.JsonValue).find(
      (mapping) => mapping.labTestCode.toUpperCase() === testCode.toUpperCase()
    );
  }

  private ensureNoDuplicateActiveMapping(
    mappings: readonly LaboratoryBillingMappingEntry[],
    testCode: string
  ): void {
    const active = mappings.filter(
      (mapping) => mapping.status === "ACTIVE" && mapping.labTestCode.toUpperCase() === testCode.toUpperCase()
    );
    if (active.length > 1) throw new ConflictError("Duplicate active laboratory billing mapping configuration");
  }

  private pendingResponse(labTest: LabTestRecord, asOf: Date): LaboratoryBillingMappingResponseDto {
    return {
      labTestCode: labTest.testCode,
      labTestName: labTest.name,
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
    if (!value) throw new ConflictError("Laboratory billing mapping configuration version conflict");
    return value as BillingConfigurationRecord;
  }

  private toResponse(
    labTest: LabTestRecord,
    configuration: BillingConfigurationRecord | null,
    mapping: LaboratoryBillingMappingEntry | undefined,
    serviceVersion: BillingServiceVersionRecord,
    asOf: Date
  ): LaboratoryBillingMappingResponseDto {
    const price = Number(serviceVersion.price);
    return {
      labTestCode: labTest.testCode,
      labTestName: labTest.name,
      billingServiceCode: serviceVersion.service.serviceCode,
      billingServiceName: serviceVersion.service.serviceName,
      billingServiceVersion: `v${serviceVersion.versionNumber.toString()}`,
      status: mapping?.status ?? "ACTIVE",
      effectiveFrom: mapping?.effectiveFrom ?? toDateString(serviceVersion.effectiveFrom),
      effectiveTo: mapping?.effectiveTo ?? (serviceVersion.effectiveTo ? toDateString(serviceVersion.effectiveTo) : null),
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
      configurationStatus: configuration?.status ?? "PREVIEW",
      mappingState: "CONFIGURED",
      resolutionStatus: "RESOLVED",
      version: configuration?.version ?? 0
    };
  }

  private resolveAsOf(value: string | Date | undefined): Date {
    if (!value) return new Date();
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) throw new BusinessRuleError("Valid mapping resolution date is required");
    return date;
  }

  private async recordAudit(
    context: LaboratoryServiceContext,
    action: string,
    labTest: LabTestRecord,
    metadata: Record<string, unknown>
  ): Promise<void> {
    await this.auditRepository.create({
      actorUserId: context.actorUserId,
      hospitalId: context.hospitalId,
      action,
      resourceType: "laboratory_billing_mapping",
      resourceId: labTest.id,
      metadata: { testCode: labTest.testCode, ...metadata }
    });
  }
}

function isLaboratoryBillingMappingEntry(value: unknown): value is LaboratoryBillingMappingEntry {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return typeof record.labTestCode === "string"
    && typeof record.configurationKey === "string"
    && typeof (record.serviceVersionId ?? record.billingServiceVersionId) === "string"
    && (!record.status || record.status === "ACTIVE" || record.status === "INACTIVE");
}

function toDateString(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export const laboratoryBillingMappingService = new LaboratoryBillingMappingService();
