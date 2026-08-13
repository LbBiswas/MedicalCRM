import { BillingApprovalStatus, BillingCatalogStatus } from "@prisma/client";
import { BusinessRuleError } from "../../src/shared/errors/app-error";
import { BillingServiceVersionsService } from "../../src/modules/billing/service-versions.service";
import type {
  BillingServiceVersionsRepository,
  BillingServiceVersionLookupRecord
} from "../../src/modules/billing/service-versions.repository.interface";
import type { BillingServiceVersionServiceContext } from "../../src/modules/billing/service-versions.types";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const userId = "44444444-4444-4444-8444-444444444444";
const context: BillingServiceVersionServiceContext = { hospitalId, actorUserId: userId };

function serviceVersion(
  overrides: Partial<BillingServiceVersionLookupRecord> = {}
): BillingServiceVersionLookupRecord {
  return {
    id: "55555555-5555-4555-8555-555555555555",
    serviceId: "66666666-6666-4666-8666-666666666666",
    versionNumber: 2,
    effectiveFrom: new Date("2026-07-01T00:00:00.000Z"),
    effectiveTo: null,
    price: "250.50" as never,
    unit: "each",
    approvalStatus: BillingApprovalStatus.APPROVED,
    pricingRuleId: null,
    discountRuleId: null,
    taxId: null,
    createdBy: userId,
    updatedBy: null,
    createdAt: new Date("2026-07-01T00:00:00.000Z"),
    updatedAt: new Date("2026-07-01T00:00:00.000Z"),
    version: 1,
    service: {
      id: "66666666-6666-4666-8666-666666666666",
      serviceCode: "LAB-CBC",
      serviceName: "Complete Blood Count",
      category: "LAB",
      status: BillingCatalogStatus.ACTIVE
    },
    ...overrides
  };
}

function repositoryMock(
  overrides: Partial<Record<keyof BillingServiceVersionsRepository, jest.Mock>> = {}
) {
  return {
    search: jest.fn().mockResolvedValue({ content: [serviceVersion()], totalElements: 1 }),
    ...overrides
  } satisfies Record<keyof BillingServiceVersionsRepository, jest.Mock>;
}

describe("billing service versions service", () => {
  it("searches active approved service versions with frozen defaults", async () => {
    const repository = repositoryMock();
    const service = new BillingServiceVersionsService(() => repository);

    const result = await service.search(context, { page: 0, size: 20 });

    expect(repository.search).toHaveBeenCalledWith({
      hospitalId,
      approvalStatus: BillingApprovalStatus.APPROVED,
      status: BillingCatalogStatus.ACTIVE,
      page: 0,
      size: 20,
      sortBy: "serviceName",
      sortDirection: "asc"
    });
    expect(result).toMatchObject({
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
      content: [
        {
          serviceVersionId: "55555555-5555-4555-8555-555555555555",
          serviceId: "66666666-6666-4666-8666-666666666666",
          serviceName: "Complete Blood Count",
          serviceCode: "LAB-CBC",
          category: "LAB",
          price: 250.5,
          unit: "each",
          approvalStatus: BillingApprovalStatus.APPROVED,
          status: BillingCatalogStatus.ACTIVE,
          versionNumber: 2,
          effectiveFrom: "2026-07-01",
          effectiveTo: null
        }
      ]
    });
  });

  it("passes explicit filters, sorting, and pagination to the repository", async () => {
    const repository = repositoryMock();
    const service = new BillingServiceVersionsService(() => repository);

    await service.search(context, {
      search: "cbc",
      serviceName: "blood",
      serviceCode: "LAB",
      category: "LAB",
      approvalStatus: BillingApprovalStatus.APPROVED,
      status: BillingCatalogStatus.ACTIVE,
      page: 2,
      size: 10,
      sortBy: "price",
      sortDirection: "desc"
    });

    expect(repository.search).toHaveBeenCalledWith({
      hospitalId,
      search: "cbc",
      serviceName: "blood",
      serviceCode: "LAB",
      category: "LAB",
      approvalStatus: BillingApprovalStatus.APPROVED,
      status: BillingCatalogStatus.ACTIVE,
      page: 2,
      size: 10,
      sortBy: "price",
      sortDirection: "desc"
    });
  });

  it("always enforces active approved service versions", async () => {
    const repository = repositoryMock();
    const service = new BillingServiceVersionsService(() => repository);

    await service.search(context, {
      approvalStatus: BillingApprovalStatus.REJECTED,
      status: BillingCatalogStatus.INACTIVE,
      page: 0,
      size: 20
    });

    expect(repository.search).toHaveBeenCalledWith(
      expect.objectContaining({
        approvalStatus: BillingApprovalStatus.APPROVED,
        status: BillingCatalogStatus.ACTIVE
      })
    );
  });

  it("requires hospital context", async () => {
    const service = new BillingServiceVersionsService(() => repositoryMock());

    await expect(
      service.search({ hospitalId: "", actorUserId: userId }, { page: 0, size: 20 })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });
});
