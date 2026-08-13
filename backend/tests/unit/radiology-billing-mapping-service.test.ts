import { BillingApprovalStatus, BillingCatalogStatus } from "@prisma/client";
import { RadiologyBillingMappingService } from "../../src/modules/radiology/radiology-billing-mapping.service";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../src/shared/errors/app-error";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const actorUserId = "22222222-2222-4222-8222-222222222222";
const serviceVersionId = "33333333-3333-4333-8333-333333333333";
const billingServiceId = "44444444-4444-4444-8444-444444444444";
const context = { hospitalId, actorUserId, requestId: "REQ-1", correlationId: "CORR-1" };

interface AuditCreateInput {
  readonly metadata?: Record<string, unknown>;
}

function radiologyService(overrides: Record<string, unknown> = {}) {
  return {
    serviceNumber: "RSV2026000001",
    serviceName: "Chest X-Ray",
    active: true,
    status: "ACTIVE",
    ...overrides
  };
}

function billingServiceVersion(overrides: Record<string, unknown> = {}) {
  return {
    id: serviceVersionId,
    serviceId: billingServiceId,
    versionNumber: 2,
    effectiveFrom: new Date("2026-08-01T00:00:00.000Z"),
    effectiveTo: null,
    price: 350,
    unit: "EACH",
    approvalStatus: BillingApprovalStatus.APPROVED,
    service: {
      id: billingServiceId,
      serviceCode: "RAD-CXR",
      serviceName: "Radiology Chest X-Ray",
      category: "RADIOLOGY",
      status: BillingCatalogStatus.ACTIVE,
      hospitalId,
      deletedAt: null
    },
    tax: {
      taxCode: "GST",
      taxName: "GST",
      rate: 5
    },
    discountRule: {
      ruleCode: "DISC-RAD",
      ruleName: "Radiology Discount",
      authorizationLevel: "BILLING_ADMIN",
      status: "ACTIVE"
    },
    ...overrides
  };
}

function configuration(overrides: Record<string, unknown> = {}) {
  return {
    id: "55555555-5555-4555-8555-555555555555",
    configurationValue: {
      mappings: [
        {
          configurationKey: "RSV2026000001",
          radiologyServiceNumber: "RSV2026000001",
          billingServiceId,
          billingServiceVersionId: serviceVersionId,
          serviceVersionId,
          businessIdentifier: "RAD-CXR",
          status: "ACTIVE",
          effectiveFrom: "2026-08-01",
          effectiveTo: null,
          priority: 0
        }
      ]
    },
    status: "ACTIVE",
    effectiveFrom: null,
    effectiveTo: null,
    version: 1,
    ...overrides
  };
}

function fixture(
  input: {
    readonly radiologyServiceRecord?: unknown;
    readonly billingServiceVersionRecord?: unknown;
    readonly configurationRecord?: unknown;
  } = {}
) {
  const repository = {
    findRadiologyServiceByNumber: jest
      .fn()
      .mockResolvedValue(
        "radiologyServiceRecord" in input ? input.radiologyServiceRecord : radiologyService()
      ),
    findBillingServiceVersion: jest
      .fn()
      .mockResolvedValue(
        "billingServiceVersionRecord" in input
          ? input.billingServiceVersionRecord
          : billingServiceVersion()
      ),
    findBillingConfiguration: jest
      .fn()
      .mockResolvedValue(
        "configurationRecord" in input ? input.configurationRecord : configuration()
      ),
    createBillingConfiguration: jest
      .fn()
      .mockImplementation(
        (data: {
          readonly configurationValue: unknown;
          readonly effectiveFrom?: Date | null;
          readonly effectiveTo?: Date | null;
        }) =>
          Promise.resolve({
            id: "66666666-6666-4666-8666-666666666666",
            configurationValue: data.configurationValue,
            status: "ACTIVE",
            effectiveFrom: data.effectiveFrom ?? null,
            effectiveTo: data.effectiveTo ?? null,
            version: 1
          })
      ),
    updateBillingConfiguration: jest.fn().mockImplementation(
      (
        _hospitalId: string,
        id: string,
        version: number,
        data: {
          readonly configurationValue: unknown;
          readonly effectiveFrom?: Date | null;
          readonly effectiveTo?: Date | null;
        }
      ) =>
        Promise.resolve({
          id,
          configurationValue: data.configurationValue,
          status: "ACTIVE",
          effectiveFrom: data.effectiveFrom ?? null,
          effectiveTo: data.effectiveTo ?? null,
          version: version + 1
        })
    )
  };
  const audit = { create: jest.fn().mockResolvedValue(undefined) };
  const service = new RadiologyBillingMappingService(() => repository as never, audit);
  return { service, repository, audit };
}

describe("RadiologyBillingMappingService", () => {
  it("resolves an active radiology billing mapping to an explicit approved service version", async () => {
    const { service, repository } = fixture();

    const result = await service.getMapping(context, "RSV2026000001", { asOf: "2026-08-10" });

    expect(repository.findBillingServiceVersion).toHaveBeenCalledWith(hospitalId, serviceVersionId);
    expect(result).toMatchObject({
      radiologyServiceNumber: "RSV2026000001",
      billingServiceCode: "RAD-CXR",
      billingServiceVersion: "v2",
      billingServiceVersionNumber: 2,
      price: 350,
      amount: 350,
      currencyCode: "INR",
      asOf: "2026-08-10T00:00:00.000Z",
      resolutionStatus: "RESOLVED",
      mappingState: "CONFIGURED"
    });
  });

  it("returns pending configuration when no mapping configuration exists", async () => {
    const { service } = fixture({ configurationRecord: null });

    const result = await service.getMapping(context, "RSV2026000001");

    expect(result).toMatchObject({
      status: "PENDING_CONFIGURATION",
      resolutionStatus: "PENDING_CONFIGURATION",
      mappingState: "PENDING_CONFIGURATION"
    });
  });

  it("returns pending configuration when configuration exists without the requested RSV mapping", async () => {
    const { service, repository } = fixture({
      configurationRecord: configuration({
        configurationValue: {
          mappings: [
            {
              configurationKey: "RSV2026000999",
              radiologyServiceNumber: "RSV2026000999",
              billingServiceId,
              billingServiceVersionId: serviceVersionId,
              serviceVersionId,
              businessIdentifier: "RAD-OTHER",
              status: "ACTIVE",
              effectiveFrom: "2026-08-01",
              effectiveTo: null,
              priority: 0
            }
          ]
        }
      })
    });

    const result = await service.getMapping(context, "RSV2026000001", { asOf: "2026-08-10" });

    expect(repository.findBillingServiceVersion).not.toHaveBeenCalled();
    expect(result.mappingState).toBe("PENDING_CONFIGURATION");
  });

  it("returns pending configuration instead of failing display when the mapped billing service is inactive", async () => {
    const { service } = fixture({
      billingServiceVersionRecord: billingServiceVersion({
        service: {
          ...billingServiceVersion().service,
          status: BillingCatalogStatus.INACTIVE
        }
      })
    });

    const result = await service.getMapping(context, "RSV2026000001", { asOf: "2026-08-10" });

    expect(result).toMatchObject({
      radiologyServiceNumber: "RSV2026000001",
      status: "PENDING_CONFIGURATION",
      resolutionStatus: "PENDING_CONFIGURATION",
      mappingState: "PENDING_CONFIGURATION",
      configurationStatus: "ACTIVE",
      version: 1
    });
  });

  it("creates a JSON-backed mapping without creating a dedicated table", async () => {
    const { service, repository, audit } = fixture({ configurationRecord: null });

    const result = await service.upsertMapping(context, "RSV2026000001", {
      billingServiceVersionId: serviceVersionId,
      effectiveFrom: "2026-08-01"
    });

    expect(repository.createBillingConfiguration).toHaveBeenCalled();
    expect(repository.updateBillingConfiguration).not.toHaveBeenCalled();
    expect(audit.create).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "radiology.billing_mapping.upsert",
        resourceType: "radiology_billing_mapping"
      })
    );
    const auditCalls = audit.create.mock.calls as Array<[AuditCreateInput]>;
    expect(auditCalls[0]?.[0].metadata).toMatchObject({
      radiologyServiceNumber: "RSV2026000001"
    });
    expect(result.mappingState).toBe("CONFIGURED");
  });

  it("rejects unknown radiology services", async () => {
    const { service } = fixture({ radiologyServiceRecord: null });

    await expect(service.getMapping(context, "RSV2026000001")).rejects.toBeInstanceOf(
      NotFoundError
    );
  });

  it("rejects unapproved billing service versions", async () => {
    const { service } = fixture({
      billingServiceVersionRecord: billingServiceVersion({
        approvalStatus: BillingApprovalStatus.DRAFT
      })
    });

    await expect(
      service.upsertMapping(context, "RSV2026000001", {
        billingServiceVersionId: serviceVersionId
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("rejects expired billing service versions for the as-of date", async () => {
    const { service } = fixture({
      billingServiceVersionRecord: billingServiceVersion({
        effectiveTo: new Date("2026-08-05T00:00:00.000Z")
      })
    });

    await expect(
      service.getMapping(context, "RSV2026000001", { asOf: "2026-08-10" })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("accepts a version that expires exactly at the as-of timestamp", async () => {
    const { service } = fixture({
      billingServiceVersionRecord: billingServiceVersion({
        effectiveTo: new Date("2026-08-10T00:00:00.000Z")
      })
    });

    const result = await service.getMapping(context, "RSV2026000001", {
      asOf: "2026-08-10T00:00:00.000Z"
    });

    expect(result.resolutionStatus).toBe("RESOLVED");
  });

  it("rejects a future billing service version before the as-of timestamp", async () => {
    const { service } = fixture({
      billingServiceVersionRecord: billingServiceVersion({
        effectiveFrom: new Date("2026-08-11T00:00:00.000Z")
      })
    });

    await expect(
      service.getMapping(context, "RSV2026000001", { asOf: "2026-08-10" })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("rejects ambiguous equal-priority active mappings without selecting a fallback", async () => {
    const { service, repository } = fixture({
      configurationRecord: configuration({
        configurationValue: {
          mappings: [
            {
              configurationKey: "RSV2026000001",
              radiologyServiceNumber: "RSV2026000001",
              billingServiceId,
              billingServiceVersionId: serviceVersionId,
              serviceVersionId,
              businessIdentifier: "RAD-CXR",
              status: "ACTIVE",
              effectiveFrom: "2026-08-01",
              priority: 0
            },
            {
              configurationKey: "RSV2026000001",
              radiologyServiceNumber: "RSV2026000001",
              billingServiceId,
              billingServiceVersionId: "77777777-7777-4777-8777-777777777777",
              serviceVersionId: "77777777-7777-4777-8777-777777777777",
              businessIdentifier: "RAD-CXR-ALT",
              status: "ACTIVE",
              effectiveFrom: "2026-08-01",
              priority: 0
            }
          ]
        }
      })
    });

    await expect(
      service.getMapping(context, "RSV2026000001", { asOf: "2026-08-10" })
    ).rejects.toBeInstanceOf(ConflictError);
    expect(repository.findBillingServiceVersion).not.toHaveBeenCalled();
  });

  it("does not call financial charge creation collaborators during resolution", async () => {
    const { service, repository } = fixture();

    await service.getMapping(context, "RSV2026000001", { asOf: "2026-08-10" });

    expect(repository).not.toHaveProperty("submitToBillingCore");
    expect(repository).not.toHaveProperty("createPatientCharge");
    expect(repository).not.toHaveProperty("createChargeSheet");
  });

  it("rejects cross-hospital billing service versions", async () => {
    const { service } = fixture({
      billingServiceVersionRecord: billingServiceVersion({
        service: {
          ...billingServiceVersion().service,
          hospitalId: "99999999-9999-4999-8999-999999999999"
        }
      })
    });

    await expect(
      service.upsertMapping(context, "RSV2026000001", {
        billingServiceVersionId: serviceVersionId
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("rejects configuration version conflicts during update", async () => {
    const { service } = fixture();

    await expect(
      service.upsertMapping(context, "RSV2026000001", {
        billingServiceVersionId: serviceVersionId,
        expectedVersion: 99
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });
});
