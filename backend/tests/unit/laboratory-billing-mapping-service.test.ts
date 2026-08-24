import { BillingApprovalStatus, BillingCatalogStatus } from "@prisma/client";
import { LaboratoryBillingMappingService } from "../../src/modules/laboratory/laboratory-billing-mapping.service";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../src/shared/errors/app-error";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const actorUserId = "22222222-2222-4222-8222-222222222222";
const serviceVersionId = "33333333-3333-4333-8333-333333333333";
const billingServiceId = "44444444-4444-4444-8444-444444444444";
const context = { hospitalId, actorUserId, requestId: "REQ-1", correlationId: "CORR-1" };

function labTest(overrides: Record<string, unknown> = {}) {
  return {
    id: "55555555-5555-4555-8555-555555555555",
    testCode: "LAB-CBC",
    name: "Complete Blood Count",
    active: true,
    departmentId: "66666666-6666-4666-8666-666666666666",
    ...overrides
  };
}

function billingServiceVersion(overrides: Record<string, unknown> = {}) {
  return {
    id: serviceVersionId,
    versionNumber: 3,
    effectiveFrom: new Date("2026-08-01T00:00:00.000Z"),
    effectiveTo: null,
    price: 1500,
    unit: "EACH",
    approvalStatus: BillingApprovalStatus.APPROVED,
    service: {
      id: billingServiceId,
      serviceCode: "BIL-LAB-CBC",
      serviceName: "CBC Billing Service",
      category: "LABORATORY",
      status: BillingCatalogStatus.ACTIVE,
      hospitalId,
      deletedAt: null
    },
    tax: null,
    discountRule: null,
    ...overrides
  };
}

function configuration(overrides: Record<string, unknown> = {}) {
  return {
    id: "77777777-7777-4777-8777-777777777777",
    configurationValue: {
      mappings: [
        {
          configurationKey: "LAB-CBC",
          labTestCode: "LAB-CBC",
          billingServiceId,
          billingServiceVersionId: serviceVersionId,
          serviceVersionId,
          businessIdentifier: "BIL-LAB-CBC",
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
    readonly labTestRecord?: unknown;
    readonly billingServiceVersionRecord?: unknown;
    readonly configurationRecord?: unknown;
  } = {}
) {
  const repository = {
    findLabTestByCode: jest
      .fn()
      .mockResolvedValue("labTestRecord" in input ? input.labTestRecord : labTest()),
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
      .mockImplementation((data: { readonly configurationValue: unknown }) =>
        Promise.resolve({
          id: "88888888-8888-4888-8888-888888888888",
          configurationValue: data.configurationValue,
          status: "ACTIVE",
          effectiveFrom: null,
          effectiveTo: null,
          version: 1
        })
      ),
    updateBillingConfiguration: jest.fn().mockImplementation(
      (
        _hospitalId: string,
        id: string,
        version: number,
        data: { readonly configurationValue: unknown }
      ) =>
        Promise.resolve({
          id,
          configurationValue: data.configurationValue,
          status: "ACTIVE",
          effectiveFrom: null,
          effectiveTo: null,
          version: version + 1
        })
    )
  };
  const audit = { create: jest.fn().mockResolvedValue(undefined) };
  const service = new LaboratoryBillingMappingService(() => repository as never, audit);
  return { service, repository, audit };
}

describe("LaboratoryBillingMappingService", () => {
  it("resolves an active lab test billing mapping to the approved service version price", async () => {
    const { service, repository } = fixture();

    const result = await service.getMapping(context, "LAB-CBC", { asOf: "2026-08-10" });

    expect(repository.findBillingServiceVersion).toHaveBeenCalledWith(hospitalId, serviceVersionId);
    expect(result).toMatchObject({
      labTestCode: "LAB-CBC",
      billingServiceCode: "BIL-LAB-CBC",
      billingServiceVersion: "v3",
      amount: 1500,
      currencyCode: "INR",
      mappingState: "CONFIGURED",
      resolutionStatus: "RESOLVED"
    });
  });

  it("returns pending configuration when no laboratory billing configuration exists", async () => {
    const { service } = fixture({ configurationRecord: null });

    const result = await service.getMapping(context, "LAB-CBC", {});

    expect(result).toMatchObject({
      status: "PENDING_CONFIGURATION",
      mappingState: "PENDING_CONFIGURATION",
      resolutionStatus: "PENDING_CONFIGURATION"
    });
  });

  it("creates a mapping in BillingConfiguration and audits the creation", async () => {
    const { service, repository, audit } = fixture({ configurationRecord: null });

    const result = await service.upsertMapping(context, "LAB-CBC", {
      billingServiceVersionId: serviceVersionId,
      effectiveFrom: "2026-08-01"
    });

    expect(repository.createBillingConfiguration).toHaveBeenCalled();
    expect(repository.updateBillingConfiguration).not.toHaveBeenCalled();
    type AuditPayload = {
      readonly action: string;
      readonly resourceType: string;
      readonly resourceId: string;
      readonly metadata?: unknown;
    };
    const auditCreate = audit.create as jest.MockedFunction<(payload: AuditPayload) => Promise<void>>;
    const auditPayload = auditCreate.mock.calls[0]?.[0];
    expect(auditPayload).toMatchObject({
      action: "laboratory.billing_mapping.created",
      resourceType: "laboratory_billing_mapping",
      resourceId: "55555555-5555-4555-8555-555555555555"
    });
    expect(auditPayload?.metadata).toMatchObject({ testCode: "LAB-CBC" });
    expect(result.mappingState).toBe("CONFIGURED");
  });

  it("rejects unknown lab tests", async () => {
    const { service } = fixture({ labTestRecord: null });

    await expect(service.getMapping(context, "LAB-CBC", {})).rejects.toBeInstanceOf(NotFoundError);
  });

  it("rejects unapproved billing service versions", async () => {
    const { service } = fixture({
      billingServiceVersionRecord: billingServiceVersion({
        approvalStatus: BillingApprovalStatus.DRAFT
      })
    });

    await expect(
      service.upsertMapping(context, "LAB-CBC", { billingServiceVersionId: serviceVersionId })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("rejects configuration version conflicts during update", async () => {
    const { service } = fixture();

    await expect(
      service.upsertMapping(context, "LAB-CBC", {
        billingServiceVersionId: serviceVersionId,
        expectedVersion: 99
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });
});
