import { BillingCatalogStatus } from "@prisma/client";
import {
  createBillingServiceSchema,
  createBillingServiceVersionSchema,
  searchBillingServicesSchema,
  updateBillingServiceSchema
} from "../../src/modules/billing/catalog-management.validators";

describe("billing catalog management validation", () => {
  it("normalizes service codes and categories", () => {
    expect(
      createBillingServiceSchema.parse({
        serviceCode: "bill-rad-qa",
        serviceName: "Radiology QA Service",
        category: "radiology"
      })
    ).toEqual({
      serviceCode: "BILL-RAD-QA",
      serviceName: "Radiology QA Service",
      category: "RADIOLOGY"
    });
  });

  it("rejects invalid service codes", () => {
    expect(() =>
      createBillingServiceSchema.parse({
        serviceCode: "bad code",
        serviceName: "Bad Code",
        category: "RADIOLOGY"
      })
    ).toThrow();
  });

  it("rejects invalid money and effective date ranges", () => {
    expect(() =>
      createBillingServiceVersionSchema.parse({
        price: -1,
        unit: "EACH",
        effectiveFrom: "2026-08-15T00:00:00.000Z"
      })
    ).toThrow();

    expect(() =>
      createBillingServiceVersionSchema.parse({
        price: 3500.123,
        unit: "EACH",
        effectiveFrom: "2026-08-15T00:00:00.000Z"
      })
    ).toThrow();

    expect(() =>
      createBillingServiceVersionSchema.parse({
        price: 3500,
        unit: "EACH",
        effectiveFrom: "2026-08-15T00:00:00.000Z",
        effectiveTo: "2026-08-14T00:00:00.000Z"
      })
    ).toThrow();
  });

  it("applies catalog search defaults and accepts status filters", () => {
    expect(searchBillingServicesSchema.parse({ status: BillingCatalogStatus.DRAFT })).toEqual({
      status: BillingCatalogStatus.DRAFT,
      page: 0,
      size: 20,
      sortBy: "serviceName",
      sortDirection: "asc"
    });
  });

  it("requires at least one update field", () => {
    expect(() => updateBillingServiceSchema.parse({})).toThrow();
  });
});
