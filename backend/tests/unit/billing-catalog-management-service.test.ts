import { BillingApprovalStatus, BillingCatalogStatus } from "@prisma/client";
import { AuditRepository } from "../../src/modules/audit/audit.repository";
import { BillingCatalogManagementService } from "../../src/modules/billing/catalog-management.service";
import type { BillingCatalogManagementRepository } from "../../src/modules/billing/catalog-management.repository.interface";
import { BusinessRuleError, ConflictError } from "../../src/shared/errors/app-error";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const actorUserId = "22222222-2222-4222-8222-222222222222";
const context = { hospitalId, actorUserId };

const serviceRecord = (overrides: Record<string, unknown> = {}) => ({
  id: "33333333-3333-4333-8333-333333333333",
  hospitalId,
  serviceCode: "BILL-RAD-QA",
  serviceName: "Radiology QA Service",
  category: "RADIOLOGY",
  status: BillingCatalogStatus.DRAFT,
  createdBy: actorUserId,
  updatedBy: actorUserId,
  deletedAt: null,
  createdAt: new Date("2026-08-15T00:00:00.000Z"),
  updatedAt: new Date("2026-08-15T00:00:00.000Z"),
  version: 1,
  versions: [],
  _count: { versions: 0 },
  ...overrides
});

const versionRecord = (overrides: Record<string, unknown> = {}) => ({
  id: "44444444-4444-4444-8444-444444444444",
  serviceId: "33333333-3333-4333-8333-333333333333",
  versionNumber: 1,
  effectiveFrom: new Date("2026-08-15T00:00:00.000Z"),
  effectiveTo: null,
  price: "3500.00" as never,
  unit: "EACH",
  approvalStatus: BillingApprovalStatus.DRAFT,
  pricingRuleId: null,
  discountRuleId: null,
  taxId: null,
  createdBy: actorUserId,
  updatedBy: actorUserId,
  createdAt: new Date("2026-08-15T00:00:00.000Z"),
  updatedAt: new Date("2026-08-15T00:00:00.000Z"),
  version: 1,
  ...overrides
});

function repositoryMock(
  overrides: Partial<Record<keyof BillingCatalogManagementRepository, jest.Mock>> = {}
) {
  return {
    searchServices: jest.fn().mockResolvedValue({ content: [serviceRecord()], totalElements: 1 }),
    findServiceByCode: jest.fn().mockResolvedValue(null),
    createService: jest.fn().mockResolvedValue(serviceRecord()),
    updateService: jest.fn().mockResolvedValue(serviceRecord({ serviceName: "Updated Name" })),
    nextVersionNumber: jest.fn().mockResolvedValue(1),
    createVersion: jest.fn().mockResolvedValue(versionRecord()),
    findVersionByServiceCode: jest
      .fn()
      .mockResolvedValue(versionRecord({ service: serviceRecord() })),
    findOverlappingApprovedVersion: jest.fn().mockResolvedValue(null),
    updateVersion: jest
      .fn()
      .mockResolvedValue(versionRecord({ approvalStatus: BillingApprovalStatus.PENDING })),
    countPendingVersionsByCategory: jest.fn().mockResolvedValue([]),
    ...overrides
  } satisfies Record<keyof BillingCatalogManagementRepository, jest.Mock>;
}

const transactionRunner = async <TResult>(operation: (client: never) => Promise<TResult>) =>
  operation(undefined as never);

describe("billing catalog management service", () => {
  let auditCreateSpy: jest.SpiedFunction<typeof AuditRepository.prototype.create>;

  beforeEach(() => {
    auditCreateSpy = jest.spyOn(AuditRepository.prototype, "create").mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("creates a draft billing service with audit metadata", async () => {
    const repository = repositoryMock();
    const service = new BillingCatalogManagementService(() => repository, transactionRunner);

    const result = await service.createService(context, {
      serviceCode: "BILL-RAD-QA",
      serviceName: "Radiology QA Service",
      category: "RADIOLOGY"
    });

    expect(repository.createService).toHaveBeenCalledWith(
      expect.objectContaining({
        serviceCode: "BILL-RAD-QA",
        status: BillingCatalogStatus.DRAFT
      })
    );
    const auditInput = auditCreateSpy.mock.calls[0]?.[0];
    expect(auditInput?.action).toBe("billing.catalog.service.created");
    expect(auditInput?.metadata).toMatchObject({ serviceCode: "BILL-RAD-QA" });
    expect(result.serviceCode).toBe("BILL-RAD-QA");
  });

  it("prevents duplicate service code creation", async () => {
    const repository = repositoryMock({
      findServiceByCode: jest.fn().mockResolvedValue(serviceRecord())
    });
    const service = new BillingCatalogManagementService(() => repository, transactionRunner);

    await expect(
      service.createService(context, {
        serviceCode: "BILL-RAD-QA",
        serviceName: "Radiology QA Service",
        category: "RADIOLOGY"
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("creates service versions as draft so eligible search cannot consume them", async () => {
    const repository = repositoryMock({
      findServiceByCode: jest.fn().mockResolvedValue(serviceRecord())
    });
    const service = new BillingCatalogManagementService(() => repository, transactionRunner);

    const result = await service.createVersion(context, "BILL-RAD-QA", {
      price: 3500,
      unit: "EACH",
      effectiveFrom: "2026-08-15T00:00:00.000Z"
    });

    expect(repository.nextVersionNumber).toHaveBeenCalledWith(
      "33333333-3333-4333-8333-333333333333"
    );
    expect(repository.createVersion).toHaveBeenCalledWith(
      expect.objectContaining({
        versionNumber: 1,
        approvalStatus: BillingApprovalStatus.DRAFT
      })
    );
    expect(result.approvalStatus).toBe(BillingApprovalStatus.DRAFT);
  });

  it("requires actor and hospital context", async () => {
    const service = new BillingCatalogManagementService(() => repositoryMock(), transactionRunner);

    await expect(
      service.searchServices(
        { hospitalId: "", actorUserId },
        { page: 0, size: 20, sortBy: "serviceName", sortDirection: "asc" }
      )
    ).rejects.toBeInstanceOf(BusinessRuleError);
    await expect(
      service.searchServices(
        { hospitalId, actorUserId: "" },
        { page: 0, size: 20, sortBy: "serviceName", sortDirection: "asc" }
      )
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("submits a draft service version for approval", async () => {
    const repository = repositoryMock();
    const service = new BillingCatalogManagementService(() => repository, transactionRunner);

    const result = await service.submitVersion(context, "BILL-RAD-QA", 1);

    expect(repository.updateVersion).toHaveBeenCalledWith(
      "44444444-4444-4444-8444-444444444444",
      expect.objectContaining({
        approvalStatus: BillingApprovalStatus.PENDING,
        updatedBy: actorUserId
      })
    );
    expect(auditCreateSpy.mock.calls[0]?.[0]?.action).toBe(
      "billing.catalog.service_version.submitted"
    );
    expect(result.approvalStatus).toBe(BillingApprovalStatus.PENDING);
  });

  it("prevents the creator from approving their own service version", async () => {
    const repository = repositoryMock({
      findVersionByServiceCode: jest.fn().mockResolvedValue(
        versionRecord({
          approvalStatus: BillingApprovalStatus.PENDING,
          service: serviceRecord()
        })
      )
    });
    const service = new BillingCatalogManagementService(() => repository, transactionRunner);

    await expect(service.approveVersion(context, "BILL-RAD-QA", 1)).rejects.toBeInstanceOf(
      BusinessRuleError
    );
    expect(repository.updateVersion).not.toHaveBeenCalled();
  });

  it("prevents approval when an approved effective period already overlaps", async () => {
    const approverContext = { hospitalId, actorUserId: "55555555-5555-4555-8555-555555555555" };
    const repository = repositoryMock({
      findVersionByServiceCode: jest.fn().mockResolvedValue(
        versionRecord({
          approvalStatus: BillingApprovalStatus.PENDING,
          service: serviceRecord()
        })
      ),
      findOverlappingApprovedVersion: jest.fn().mockResolvedValue(
        versionRecord({
          id: "66666666-6666-4666-8666-666666666666",
          versionNumber: 2,
          approvalStatus: BillingApprovalStatus.APPROVED
        })
      )
    });
    const service = new BillingCatalogManagementService(() => repository, transactionRunner);

    await expect(service.approveVersion(approverContext, "BILL-RAD-QA", 1)).rejects.toBeInstanceOf(
      ConflictError
    );
    expect(repository.updateVersion).not.toHaveBeenCalled();
  });

  it("activates an approved service version through the parent service active state", async () => {
    const repository = repositoryMock({
      findVersionByServiceCode: jest.fn().mockResolvedValue(
        versionRecord({
          approvalStatus: BillingApprovalStatus.APPROVED,
          service: serviceRecord({ status: BillingCatalogStatus.APPROVED })
        })
      )
    });
    const service = new BillingCatalogManagementService(() => repository, transactionRunner);

    await service.activateVersion(context, "BILL-RAD-QA", 1);

    expect(repository.updateService).toHaveBeenCalledWith(
      hospitalId,
      "BILL-RAD-QA",
      expect.objectContaining({
        status: BillingCatalogStatus.ACTIVE,
        updatedBy: actorUserId
      })
    );
    expect(auditCreateSpy.mock.calls[0]?.[0]?.action).toBe(
      "billing.catalog.service_version.activated"
    );
  });

  it("returns pending approval counts by department category with zero defaults", async () => {
    const repository = repositoryMock({
      countPendingVersionsByCategory: jest
        .fn()
        .mockResolvedValue([{ category: "RADIOLOGY", count: 2 }])
    });
    const service = new BillingCatalogManagementService(() => repository, transactionRunner);

    const result = await service.getPendingApprovalSummary(context, ["radiology", "LABORATORY"]);

    expect(repository.countPendingVersionsByCategory).toHaveBeenCalledWith({
      hospitalId,
      categories: ["RADIOLOGY", "LABORATORY"]
    });
    expect(result.items).toEqual([
      { category: "RADIOLOGY", pendingApprovalCount: 2 },
      { category: "LABORATORY", pendingApprovalCount: 0 }
    ]);
  });
});
