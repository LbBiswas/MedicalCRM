import { PaymentMethod } from "@prisma/client";
import {
  allocatePaymentSchema,
  createPaymentSchema,
  searchPaymentsSchema
} from "../../src/modules/billing/payments.validators";

describe("payment validation", () => {
  it("rejects client supplied generated and audit fields on create", () => {
    const result = createPaymentSchema.safeParse({
      pfaId: "55555555-5555-4555-8555-555555555555",
      paymentMethod: PaymentMethod.CASH,
      amount: 100,
      paymentNumber: "PAY2026000001",
      createdBy: "66666666-6666-4666-8666-666666666666"
    });

    expect(result.success).toBe(false);
  });

  it("requires positive payment amount", () => {
    expect(
      createPaymentSchema.safeParse({
        pfaId: "55555555-5555-4555-8555-555555555555",
        paymentMethod: PaymentMethod.CASH,
        amount: 0
      }).success
    ).toBe(false);
  });

  it("requires optimistic locking for allocation", () => {
    expect(
      allocatePaymentSchema.safeParse({
        invoiceId: "22222222-2222-4222-8222-222222222222",
        amount: 50
      }).success
    ).toBe(false);
  });

  it("normalizes search defaults", () => {
    expect(searchPaymentsSchema.parse({})).toMatchObject({
      page: 0,
      size: 20,
      sortBy: "createdAt",
      sortDirection: "desc"
    });
  });
});
