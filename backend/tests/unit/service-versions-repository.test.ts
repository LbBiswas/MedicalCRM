import { BillingApprovalStatus, BillingCatalogStatus } from "@prisma/client";
import { PrismaBillingServiceVersionsRepository } from "../../src/modules/billing/service-versions.repository";

const hospitalId = "11111111-1111-4111-8111-111111111111";

interface FindManyInput {
  readonly skip?: number;
  readonly take?: number;
  readonly where?: unknown;
  readonly orderBy?: unknown;
}

interface BillingServiceVersionMockClient {
  readonly billingServiceVersion: {
    readonly findMany: jest.Mock<Promise<readonly unknown[]>, [FindManyInput]>;
    readonly count: jest.Mock<Promise<number>, [{ readonly where?: unknown }]>;
  };
  readonly $transaction: jest.Mock<Promise<readonly unknown[]>, [readonly Promise<unknown>[]]>;
}

function prismaMock() {
  const findMany = jest.fn<Promise<readonly unknown[]>, [FindManyInput]>().mockResolvedValue([]);
  const count = jest.fn<Promise<number>, [{ readonly where?: unknown }]>().mockResolvedValue(0);
  const transaction = jest.fn<Promise<readonly unknown[]>, [readonly Promise<unknown>[]]>(
    (operations) => Promise.all(operations)
  );

  return {
    billingServiceVersion: {
      findMany,
      count
    },
    $transaction: transaction
  } satisfies BillingServiceVersionMockClient;
}

describe("billing service versions repository", () => {
  it("enforces hospital scope and active approved lookup filters", async () => {
    const client = prismaMock();
    const repository = new PrismaBillingServiceVersionsRepository(client as never);

    await repository.search({
      hospitalId,
      search: "cbc",
      serviceName: "blood",
      serviceCode: "LAB",
      category: "LAB",
      approvalStatus: BillingApprovalStatus.APPROVED,
      status: BillingCatalogStatus.ACTIVE,
      page: 1,
      size: 25,
      sortBy: "serviceName",
      sortDirection: "asc"
    });

    const findManyCalls = client.billingServiceVersion.findMany.mock.calls as ReadonlyArray<
      readonly [FindManyInput]
    >;
    const findManyInput = findManyCalls[0]?.[0];
    expect(findManyInput).toBeDefined();
    expect(findManyInput).toMatchObject({
      skip: 25,
      take: 25,
      where: {
        approvalStatus: BillingApprovalStatus.APPROVED,
        service: {
          hospitalId,
          deletedAt: null,
          status: BillingCatalogStatus.ACTIVE,
          category: "LAB",
          serviceName: { contains: "blood", mode: "insensitive" },
          serviceCode: { contains: "LAB", mode: "insensitive" },
          OR: [
            { serviceName: { contains: "cbc", mode: "insensitive" } },
            { serviceCode: { contains: "cbc", mode: "insensitive" } }
          ]
        }
      },
      orderBy: { service: { serviceName: "asc" } }
    });
    expect(client.billingServiceVersion.count).toHaveBeenCalledWith({
      where: findManyInput?.where
    });
  });

  it("sorts by version fields when requested", async () => {
    const client = prismaMock();
    const repository = new PrismaBillingServiceVersionsRepository(client as never);

    await repository.search({
      hospitalId,
      approvalStatus: BillingApprovalStatus.APPROVED,
      status: BillingCatalogStatus.ACTIVE,
      page: 0,
      size: 20,
      sortBy: "effectiveFrom",
      sortDirection: "desc"
    });

    const findManyCalls = client.billingServiceVersion.findMany.mock.calls as ReadonlyArray<
      readonly [FindManyInput]
    >;
    expect(findManyCalls[0]?.[0]).toMatchObject({
      orderBy: { effectiveFrom: "desc" }
    });
  });
});
