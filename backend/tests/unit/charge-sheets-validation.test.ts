import { BillingSourceModule } from "@prisma/client";
import {
  chargeSheetVersionSchema,
  createChargeSheetSchema,
  searchChargeSheetsSchema
} from "../../src/modules/billing/charge-sheets.validators";

describe("charge sheet validation", () => {
  it("rejects client supplied generated and audit fields on create", () => {
    const result = createChargeSheetSchema.safeParse({
      patientId: "33333333-3333-4333-8333-333333333333",
      chargeSheetNumber: "CS2026000001",
      createdBy: "44444444-4444-4444-8444-444444444444",
      sourceModule: BillingSourceModule.LABORATORY,
      items: [{ serviceVersionId: "55555555-5555-4555-8555-555555555555", quantity: 1 }]
    });

    expect(result.success).toBe(false);
  });

  it("requires at least one charge item", () => {
    const result = createChargeSheetSchema.safeParse({
      patientId: "33333333-3333-4333-8333-333333333333",
      sourceModule: BillingSourceModule.LABORATORY,
      items: []
    });

    expect(result.success).toBe(false);
  });

  it("requires positive quantities", () => {
    const result = createChargeSheetSchema.safeParse({
      patientId: "33333333-3333-4333-8333-333333333333",
      sourceModule: BillingSourceModule.LABORATORY,
      items: [{ serviceVersionId: "55555555-5555-4555-8555-555555555555", quantity: 0 }]
    });

    expect(result.success).toBe(false);
  });

  it("normalizes search defaults", () => {
    expect(searchChargeSheetsSchema.parse({})).toMatchObject({
      page: 0,
      size: 20,
      sortBy: "createdAt",
      sortDirection: "desc"
    });
  });

  it("requires optimistic locking for lifecycle actions", () => {
    expect(chargeSheetVersionSchema.safeParse({}).success).toBe(false);
  });
});
