import {
  createAdjustmentSchema,
  searchAdjustmentsSchema
} from "../../src/modules/billing/adjustments.validators";

describe("adjustment validation", () => {
  it("rejects client supplied generated and audit fields", () => {
    const result = createAdjustmentSchema.safeParse({
      originalTransactionId: "33333333-3333-4333-8333-333333333333",
      amount: 10,
      reason: "Approved correction",
      adjustmentNumber: "ADJ2026000001",
      status: "APPLIED",
      createdBy: "66666666-6666-4666-8666-666666666666"
    });

    expect(result.success).toBe(false);
  });

  it("requires positive amount and reason", () => {
    expect(
      createAdjustmentSchema.safeParse({
        originalTransactionId: "33333333-3333-4333-8333-333333333333",
        amount: 0,
        reason: ""
      }).success
    ).toBe(false);
  });

  it("normalizes search defaults", () => {
    expect(searchAdjustmentsSchema.parse({})).toMatchObject({
      page: 0,
      size: 20,
      sortBy: "createdAt",
      sortDirection: "desc"
    });
  });
});
