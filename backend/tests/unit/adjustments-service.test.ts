import { AdjustmentStatus, FinancialDirection, FinancialTransactionType } from "@prisma/client";
import { BusinessRuleError, ConflictError } from "../../src/shared/errors/app-error";
import { AdjustmentsService } from "../../src/modules/billing/adjustments.service";
import type {
  AdjustmentRepository,
  AdjustmentWithTransaction,
  TransactionForAdjustment
} from "../../src/modules/billing/adjustments.repository.interface";
import type { AdjustmentServiceContext } from "../../src/modules/billing/adjustments.types";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const adjustmentId = "22222222-2222-4222-8222-222222222222";
const transactionId = "33333333-3333-4333-8333-333333333333";
const pfaId = "55555555-5555-4555-8555-555555555555";
const userId = "66666666-6666-4666-8666-666666666666";

const context: AdjustmentServiceContext = { hospitalId, actorUserId: userId };

function transaction(overrides: Partial<TransactionForAdjustment> = {}): TransactionForAdjustment {
  return {
    id: transactionId,
    hospitalId,
    pfaId,
    transactionNumber: "FTX2026000001",
    transactionType: FinancialTransactionType.PAYMENT_COMPLETED,
    sourceEntity: "payment",
    sourceId: transactionId,
    direction: FinancialDirection.CREDIT,
    amount: "100" as never,
    reason: "Payment completed",
    createdBy: userId,
    correlationId: null,
    transactionDate: new Date("2026-07-24T00:00:00.000Z"),
    createdAt: new Date("2026-07-24T00:00:00.000Z"),
    pfa: { id: pfaId, status: "ACTIVE" },
    ...overrides
  };
}

function adjustment(overrides: Partial<AdjustmentWithTransaction> = {}): AdjustmentWithTransaction {
  return {
    id: adjustmentId,
    hospitalId,
    originalTransactionId: transactionId,
    approvalId: null,
    adjustmentNumber: "ADJ2026000001",
    status: AdjustmentStatus.REQUESTED,
    amount: "10" as never,
    reason: "Approved correction",
    appliedAt: null,
    createdBy: userId,
    updatedBy: userId,
    createdAt: new Date("2026-07-24T00:00:00.000Z"),
    updatedAt: new Date("2026-07-24T00:00:00.000Z"),
    version: 1,
    originalTransaction: {
      id: transactionId,
      pfaId,
      transactionNumber: "FTX2026000001",
      transactionType: FinancialTransactionType.PAYMENT_COMPLETED,
      amount: "100" as never,
      transactionDate: new Date("2026-07-24T00:00:00.000Z"),
      pfa: { id: pfaId, status: "ACTIVE" }
    },
    ...overrides
  };
}

function repositoryMock(overrides: Partial<Record<keyof AdjustmentRepository, jest.Mock>> = {}) {
  return {
    create: jest.fn().mockResolvedValue(adjustment()),
    findById: jest.fn().mockResolvedValue(adjustment()),
    findTransactionForAdjustment: jest.fn().mockResolvedValue(transaction()),
    countDuplicateRequestedAdjustment: jest.fn().mockResolvedValue(0),
    search: jest.fn().mockResolvedValue({ content: [adjustment()], totalElements: 1 }),
    generateAdjustmentNumber: jest.fn().mockResolvedValue("ADJ2026000001"),
    ...overrides
  } satisfies Record<keyof AdjustmentRepository, jest.Mock>;
}

function serviceFixture(repository = repositoryMock()) {
  const service = new AdjustmentsService(
    () => repository,
    async (operation) => operation(undefined as never)
  );
  return { service, repository };
}

describe("adjustments service", () => {
  it("creates adjustment request using governed number", async () => {
    const repository = repositoryMock();
    const { service } = serviceFixture(repository);

    await service.create(context, {
      originalTransactionId: transactionId,
      amount: 10,
      reason: "Approved correction"
    });

    expect(repository.generateAdjustmentNumber).toHaveBeenCalledWith(hospitalId);
    const createMock = repository.create as jest.MockedFunction<AdjustmentRepository["create"]>;
    expect(createMock.mock.calls[0]?.[0]).toMatchObject({
      adjustmentNumber: "ADJ2026000001",
      status: AdjustmentStatus.REQUESTED,
      amount: 10,
      reason: "Approved correction",
      createdBy: userId
    });
  });

  it("blocks duplicate active adjustment request", async () => {
    const { service } = serviceFixture(
      repositoryMock({ countDuplicateRequestedAdjustment: jest.fn().mockResolvedValue(1) })
    );

    await expect(
      service.create(context, {
        originalTransactionId: transactionId,
        amount: 10,
        reason: "Approved correction"
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("requires active PFA", async () => {
    const { service } = serviceFixture(
      repositoryMock({
        findTransactionForAdjustment: jest
          .fn()
          .mockResolvedValue(transaction({ pfa: { id: pfaId, status: "CLOSED" } }))
      })
    );

    await expect(
      service.create(context, {
        originalTransactionId: transactionId,
        amount: 10,
        reason: "Closed PFA"
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });
});
