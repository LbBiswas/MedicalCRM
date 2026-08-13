import { PaymentMethod, PaymentStatus, ReceiptStatus } from "@prisma/client";
import { BusinessRuleError, ConflictError } from "../../src/shared/errors/app-error";
import { ReceiptsService } from "../../src/modules/billing/receipts.service";
import type {
  PaymentForReceipt,
  ReceiptRepository,
  ReceiptWithPayment
} from "../../src/modules/billing/receipts.repository.interface";
import type { ReceiptServiceContext } from "../../src/modules/billing/receipts.types";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const receiptId = "22222222-2222-4222-8222-222222222222";
const paymentId = "33333333-3333-4333-8333-333333333333";
const invoiceId = "44444444-4444-4444-8444-444444444444";
const pfaId = "55555555-5555-4555-8555-555555555555";
const userId = "66666666-6666-4666-8666-666666666666";

const context: ReceiptServiceContext = { hospitalId, actorUserId: userId };

function payment(overrides: Partial<PaymentForReceipt> = {}): PaymentForReceipt {
  return {
    id: paymentId,
    hospitalId,
    pfaId,
    invoiceId,
    currencyId: null,
    currencyCode: "INR",
    paymentNumber: "PAY2026000001",
    status: PaymentStatus.COMPLETED,
    paymentMethod: PaymentMethod.CASH,
    amount: "100" as never,
    availableAllocationAmount: "0" as never,
    externalReference: null,
    notes: null,
    paymentDate: new Date("2026-07-24T00:00:00.000Z"),
    settlementStatus: null,
    completedBy: userId,
    completedAt: new Date("2026-07-24T00:00:00.000Z"),
    createdBy: userId,
    updatedBy: userId,
    createdAt: new Date("2026-07-24T00:00:00.000Z"),
    updatedAt: new Date("2026-07-24T00:00:00.000Z"),
    version: 1,
    pfa: { id: pfaId, status: "ACTIVE" },
    ...overrides
  };
}

function receipt(overrides: Partial<ReceiptWithPayment> = {}): ReceiptWithPayment {
  return {
    id: receiptId,
    hospitalId,
    paymentId,
    invoiceId,
    receiptNumber: "RCT2026000001",
    status: ReceiptStatus.ISSUED,
    receiptAmount: "100" as never,
    receiptDate: new Date("2026-07-24T00:00:00.000Z"),
    issuedBy: userId,
    issuedAt: new Date("2026-07-24T00:00:00.000Z"),
    isReissue: false,
    createdBy: userId,
    updatedBy: userId,
    createdAt: new Date("2026-07-24T00:00:00.000Z"),
    updatedAt: new Date("2026-07-24T00:00:00.000Z"),
    payment: {
      id: paymentId,
      pfaId,
      invoiceId,
      paymentNumber: "PAY2026000001",
      status: PaymentStatus.COMPLETED,
      paymentMethod: PaymentMethod.CASH,
      amount: "100" as never,
      paymentDate: new Date("2026-07-24T00:00:00.000Z")
    },
    ...overrides
  };
}

function repositoryMock(overrides: Partial<Record<keyof ReceiptRepository, jest.Mock>> = {}) {
  return {
    create: jest.fn().mockResolvedValue(receipt()),
    findById: jest.fn().mockResolvedValue(receipt()),
    findPaymentForReceipt: jest.fn().mockResolvedValue(payment()),
    findLatestReceiptForPayment: jest.fn().mockResolvedValue(receipt()),
    countIssuedReceiptsForPayment: jest.fn().mockResolvedValue(0),
    search: jest.fn().mockResolvedValue({ content: [receipt()], totalElements: 1 }),
    generateReceiptNumber: jest.fn().mockResolvedValue("RCT2026000001"),
    ...overrides
  } satisfies Record<keyof ReceiptRepository, jest.Mock>;
}

function serviceFixture(repository = repositoryMock()) {
  const service = new ReceiptsService(
    () => repository,
    async (operation) => operation(undefined as never)
  );
  return { service, repository };
}

describe("receipts service", () => {
  it("creates immutable receipt for completed payment using governed number", async () => {
    const repository = repositoryMock();
    const { service } = serviceFixture(repository);

    await service.create(context, { paymentId });

    expect(repository.generateReceiptNumber).toHaveBeenCalledWith(hospitalId);
    const createMock = repository.create as jest.MockedFunction<ReceiptRepository["create"]>;
    expect(createMock.mock.calls[0]?.[0]).toMatchObject({
      receiptNumber: "RCT2026000001",
      status: ReceiptStatus.ISSUED,
      receiptAmount: payment().amount,
      issuedBy: userId,
      isReissue: false
    });
  });

  it("blocks receipt for non-completed payment", async () => {
    const { service } = serviceFixture(
      repositoryMock({
        findPaymentForReceipt: jest
          .fn()
          .mockResolvedValue(payment({ status: PaymentStatus.PENDING }))
      })
    );

    await expect(service.create(context, { paymentId })).rejects.toBeInstanceOf(ConflictError);
  });

  it("blocks duplicate issued receipt generation", async () => {
    const { service } = serviceFixture(
      repositoryMock({ countIssuedReceiptsForPayment: jest.fn().mockResolvedValue(1) })
    );

    await expect(service.create(context, { paymentId })).rejects.toBeInstanceOf(ConflictError);
  });

  it("requires active PFA", async () => {
    const { service } = serviceFixture(
      repositoryMock({
        findPaymentForReceipt: jest
          .fn()
          .mockResolvedValue(payment({ pfa: { id: pfaId, status: "CLOSED" } }))
      })
    );

    await expect(service.create(context, { paymentId })).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("reissues receipt as copy without mutating original", async () => {
    const repository = repositoryMock({
      create: jest
        .fn()
        .mockResolvedValue(receipt({ status: ReceiptStatus.REISSUED_COPY, isReissue: true }))
    });
    const { service } = serviceFixture(repository);

    const result = await service.reprint(context, receiptId, { reason: "Patient requested copy" });

    expect(result.status).toBe(ReceiptStatus.REISSUED_COPY);
    expect(result.isReissue).toBe(true);
  });
});
