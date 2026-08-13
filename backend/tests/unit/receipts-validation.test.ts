import {
  createReceiptSchema,
  reprintReceiptSchema,
  searchReceiptsSchema
} from "../../src/modules/billing/receipts.validators";

describe("receipt validation", () => {
  it("rejects client supplied generated and audit fields on create", () => {
    const result = createReceiptSchema.safeParse({
      paymentId: "22222222-2222-4222-8222-222222222222",
      receiptNumber: "RCT2026000001",
      receiptAmount: 100,
      issuedBy: "33333333-3333-4333-8333-333333333333"
    });

    expect(result.success).toBe(false);
  });

  it("requires payment id on create", () => {
    expect(createReceiptSchema.safeParse({}).success).toBe(false);
  });

  it("validates optional reprint reason", () => {
    expect(reprintReceiptSchema.safeParse({ reason: "" }).success).toBe(false);
    expect(reprintReceiptSchema.safeParse({ reason: "Patient requested copy" }).success).toBe(true);
  });

  it("normalizes search defaults", () => {
    expect(searchReceiptsSchema.parse({})).toMatchObject({
      page: 0,
      size: 20,
      sortBy: "createdAt",
      sortDirection: "desc"
    });
  });
});
