import { BillingApprovalStatus, BillingCatalogStatus } from "@prisma/client";
import { searchBillingServiceVersionsSchema } from "../../src/modules/billing/service-versions.validators";

describe("billing service versions validation", () => {
  it("applies frozen defaults", () => {
    expect(searchBillingServiceVersionsSchema.parse({})).toEqual({
      approvalStatus: BillingApprovalStatus.APPROVED,
      status: BillingCatalogStatus.ACTIVE,
      page: 0,
      size: 20,
      sortBy: "serviceName",
      sortDirection: "asc"
    });
  });

  it("rejects invalid page size and sort fields", () => {
    expect(() => searchBillingServiceVersionsSchema.parse({ size: 101 })).toThrow();
    expect(() => searchBillingServiceVersionsSchema.parse({ sortBy: "createdAt" })).toThrow();
  });
});
