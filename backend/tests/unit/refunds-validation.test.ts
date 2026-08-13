import {
  createRefundSchema,
  searchRefundsSchema
} from "../../src/modules/billing/refunds.validators";

describe("refund validation", () => {
  it("rejects client supplied generated and audit fields", () => {
    const result = createRefundSchema.safeParse({
      paymentId: "33333333-3333-4333-8333-333333333333",
      amount: 10,
      reason: "Duplicate payment",
      expectedPaymentVersion: 1,
      refundNumber: "RFD2026000001",
      status: "COMPLETED",
      createdBy: "66666666-6666-4666-8666-666666666666"
    });

    expect(result.success).toBe(false);
  });

  it("requires positive amount and reason", () => {
    expect(
      createRefundSchema.safeParse({
        paymentId: "33333333-3333-4333-8333-333333333333",
        amount: 0,
        reason: "",
        expectedPaymentVersion: 1
      }).success
    ).toBe(false);
  });

  it("normalizes search defaults", () => {
    expect(searchRefundsSchema.parse({})).toMatchObject({
      page: 0,
      size: 20,
      sortBy: "createdAt",
      sortDirection: "desc"
    });
  });
});
