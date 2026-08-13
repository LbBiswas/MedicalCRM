import { PaymentMethod, PaymentStatus, RefundStatus } from "@prisma/client";
import { BusinessRuleError, ConflictError } from "../../src/shared/errors/app-error";
import { RefundsService } from "../../src/modules/billing/refunds.service";
import type {
  PaymentForRefund,
  RefundRepository,
  RefundWithPayment
} from "../../src/modules/billing/refunds.repository.interface";
import type { RefundServiceContext } from "../../src/modules/billing/refunds.types";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const refundId = "22222222-2222-4222-8222-222222222222";
const paymentId = "33333333-3333-4333-8333-333333333333";
const invoiceId = "44444444-4444-4444-8444-444444444444";
const pfaId = "55555555-5555-4555-8555-555555555555";
const userId = "66666666-6666-4666-8666-666666666666";

const context: RefundServiceContext = { hospitalId, actorUserId: userId };

function payment(overrides: Partial<PaymentForRefund> = {}): PaymentForRefund {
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

function refund(overrides: Partial<RefundWithPayment> = {}): RefundWithPayment {
  return {
    id: refundId,
    hospitalId,
    paymentId,
    invoiceId,
    approvalId: null,
    refundNumber: "RFD2026000001",
    status: RefundStatus.REQUESTED,
    amount: "25" as never,
    reason: "Duplicate payment",
    approvedBy: null,
    approvedAt: null,
    completedAt: null,
    createdBy: userId,
    updatedBy: userId,
    createdAt: new Date("2026-07-24T00:00:00.000Z"),
    updatedAt: new Date("2026-07-24T00:00:00.000Z"),
    version: 1,
    payment: {
      id: paymentId,
      pfaId,
      invoiceId,
      paymentNumber: "PAY2026000001",
      status: PaymentStatus.COMPLETED,
      paymentMethod: PaymentMethod.CASH,
      amount: "100" as never,
      availableAllocationAmount: "0" as never,
      paymentDate: new Date("2026-07-24T00:00:00.000Z"),
      version: 1,
      pfa: { id: pfaId, status: "ACTIVE" }
    },
    ...overrides
  };
}

function repositoryMock(overrides: Partial<Record<keyof RefundRepository, jest.Mock>> = {}) {
  return {
    create: jest.fn().mockResolvedValue(refund()),
    findById: jest.fn().mockResolvedValue(refund()),
    findPaymentForRefund: jest.fn().mockResolvedValue(payment()),
    sumReservedRefunds: jest.fn().mockResolvedValue(0),
    countDuplicateRequestedRefund: jest.fn().mockResolvedValue(0),
    search: jest.fn().mockResolvedValue({ content: [refund()], totalElements: 1 }),
    generateRefundNumber: jest.fn().mockResolvedValue("RFD2026000001"),
    ...overrides
  } satisfies Record<keyof RefundRepository, jest.Mock>;
}

function serviceFixture(repository = repositoryMock()) {
  const service = new RefundsService(
    () => repository,
    async (operation) => operation(undefined as never)
  );
  return { service, repository };
}

describe("refunds service", () => {
  it("creates refund request using governed number", async () => {
    const repository = repositoryMock();
    const { service } = serviceFixture(repository);

    await service.create(context, {
      paymentId,
      amount: 25,
      reason: "Duplicate payment",
      expectedPaymentVersion: 1
    });

    expect(repository.generateRefundNumber).toHaveBeenCalledWith(hospitalId);
    const createMock = repository.create as jest.MockedFunction<RefundRepository["create"]>;
    expect(createMock.mock.calls[0]?.[0]).toMatchObject({
      refundNumber: "RFD2026000001",
      status: RefundStatus.REQUESTED,
      amount: 25,
      reason: "Duplicate payment",
      createdBy: userId
    });
  });

  it("blocks refund amount beyond remaining refundable balance", async () => {
    const { service } = serviceFixture(
      repositoryMock({ sumReservedRefunds: jest.fn().mockResolvedValue(90) })
    );

    await expect(
      service.create(context, {
        paymentId,
        amount: 25,
        reason: "Too much",
        expectedPaymentVersion: 1
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("blocks duplicate active refund request", async () => {
    const { service } = serviceFixture(
      repositoryMock({ countDuplicateRequestedRefund: jest.fn().mockResolvedValue(1) })
    );

    await expect(
      service.create(context, {
        paymentId,
        amount: 25,
        reason: "Duplicate payment",
        expectedPaymentVersion: 1
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("enforces optimistic payment version", async () => {
    const { service } = serviceFixture();

    await expect(
      service.create(context, {
        paymentId,
        amount: 25,
        reason: "Version mismatch",
        expectedPaymentVersion: 2
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("requires active PFA", async () => {
    const { service } = serviceFixture(
      repositoryMock({
        findPaymentForRefund: jest
          .fn()
          .mockResolvedValue(payment({ pfa: { id: pfaId, status: "CLOSED" } }))
      })
    );

    await expect(
      service.create(context, {
        paymentId,
        amount: 25,
        reason: "Closed PFA",
        expectedPaymentVersion: 1
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });
});
