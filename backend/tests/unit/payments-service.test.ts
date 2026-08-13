import { AllocationStatus, InvoiceStatus, PaymentMethod, PaymentStatus } from "@prisma/client";
import { BusinessRuleError, ConflictError } from "../../src/shared/errors/app-error";
import { PaymentsService } from "../../src/modules/billing/payments.service";
import type {
  InvoiceForPayment,
  PaymentAllocationRepository,
  PaymentRepository,
  PaymentWithAllocations
} from "../../src/modules/billing/payments.repository.interface";
import type { PaymentServiceContext } from "../../src/modules/billing/payments.types";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const paymentId = "22222222-2222-4222-8222-222222222222";
const invoiceId = "33333333-3333-4333-8333-333333333333";
const pfaId = "44444444-4444-4444-8444-444444444444";
const userId = "55555555-5555-4555-8555-555555555555";

const context: PaymentServiceContext = { hospitalId, actorUserId: userId };

function payment(overrides: Partial<PaymentWithAllocations> = {}): PaymentWithAllocations {
  return {
    id: paymentId,
    hospitalId,
    pfaId,
    invoiceId: null,
    currencyId: null,
    currencyCode: "INR",
    paymentNumber: "PAY2026000001",
    status: PaymentStatus.COMPLETED,
    paymentMethod: PaymentMethod.CASH,
    amount: "100" as never,
    availableAllocationAmount: "100" as never,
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
    allocations: [],
    ...overrides
  };
}

function invoice(overrides: Partial<InvoiceForPayment> = {}): InvoiceForPayment {
  return {
    id: invoiceId,
    hospitalId,
    pfaId,
    patientId: "66666666-6666-4666-8666-666666666666",
    status: InvoiceStatus.PENDING,
    netPayableAmount: "100" as never,
    paidAmount: "0" as never,
    outstandingAmount: "100" as never,
    version: 1,
    deletedAt: null,
    ...overrides
  };
}

function paymentRepositoryMock(
  overrides: Partial<Record<keyof PaymentRepository, jest.Mock>> = {}
) {
  return {
    create: jest.fn().mockResolvedValue(payment()),
    findById: jest.fn().mockResolvedValue(payment()),
    search: jest.fn().mockResolvedValue({ content: [payment()], totalElements: 1 }),
    updateAvailableAmount: jest
      .fn()
      .mockResolvedValue(payment({ availableAllocationAmount: "50" as never, version: 2 })),
    generatePaymentNumber: jest.fn().mockResolvedValue("PAY2026000001"),
    ...overrides
  } satisfies Record<keyof PaymentRepository, jest.Mock>;
}

function allocationRepositoryMock(
  overrides: Partial<Record<keyof PaymentAllocationRepository, jest.Mock>> = {}
) {
  return {
    create: jest.fn().mockResolvedValue(
      payment({
        availableAllocationAmount: "50" as never,
        allocations: [
          {
            id: "77777777-7777-4777-8777-777777777777",
            hospitalId,
            paymentId,
            invoiceId,
            allocationNumber: "PAY2026000001-A001",
            status: AllocationStatus.APPLIED,
            amount: "50" as never,
            allocationDate: new Date("2026-07-24T00:00:00.000Z"),
            reason: "Partial payment",
            createdBy: userId,
            updatedBy: userId,
            createdAt: new Date("2026-07-24T00:00:00.000Z"),
            updatedAt: new Date("2026-07-24T00:00:00.000Z"),
            version: 1
          }
        ]
      })
    ),
    countForPaymentInvoice: jest.fn().mockResolvedValue(0),
    countForPayment: jest.fn().mockResolvedValue(0),
    findInvoice: jest.fn().mockResolvedValue(invoice()),
    updateInvoiceBalance: jest
      .fn()
      .mockResolvedValue(invoice({ paidAmount: "50" as never, outstandingAmount: "50" as never })),
    ...overrides
  } satisfies Record<keyof PaymentAllocationRepository, jest.Mock>;
}

function serviceFixture(
  payments = paymentRepositoryMock(),
  allocations = allocationRepositoryMock(),
  pfas = { findById: jest.fn().mockResolvedValue({ id: pfaId, status: "ACTIVE" }) }
) {
  const service = new PaymentsService(
    () => ({ payments, allocations }),
    pfas,
    async (operation) => operation(undefined as never)
  );
  return { service, payments, allocations, pfas };
}

describe("payments service", () => {
  it("creates a completed payment with governed number and available amount", async () => {
    const payments = paymentRepositoryMock();
    const { service } = serviceFixture(payments);

    await service.create(context, { pfaId, paymentMethod: PaymentMethod.CASH, amount: 100 });

    expect(payments.generatePaymentNumber).toHaveBeenCalledWith(hospitalId);
    const createMock = payments.create as jest.MockedFunction<PaymentRepository["create"]>;
    expect(createMock.mock.calls[0]?.[0]).toMatchObject({
      paymentNumber: "PAY2026000001",
      status: PaymentStatus.COMPLETED,
      amount: 100,
      availableAllocationAmount: 100
    });
  });

  it("requires active PFA for payment creation", async () => {
    const { service } = serviceFixture(paymentRepositoryMock(), allocationRepositoryMock(), {
      findById: jest.fn().mockResolvedValue(null)
    });

    await expect(
      service.create(context, { pfaId, paymentMethod: PaymentMethod.CASH, amount: 100 })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("allocates payment without exceeding invoice outstanding balance", async () => {
    const payments = paymentRepositoryMock();
    const allocations = allocationRepositoryMock();
    const { service } = serviceFixture(payments, allocations);

    await service.allocate(context, paymentId, {
      invoiceId,
      amount: 50,
      reason: "Partial payment",
      expectedPaymentVersion: 1,
      expectedInvoiceVersion: 1
    });

    expect(payments.updateAvailableAmount).toHaveBeenCalledWith(
      hospitalId,
      paymentId,
      1,
      expect.objectContaining({ availableAllocationAmount: 50, updatedBy: userId })
    );
    expect(allocations.updateInvoiceBalance).toHaveBeenCalledWith(
      hospitalId,
      invoiceId,
      1,
      expect.objectContaining({
        paidAmount: 50,
        outstandingAmount: 50,
        status: InvoiceStatus.PARTIALLY_PAID
      })
    );
  });

  it("marks invoice paid when allocation clears outstanding balance", async () => {
    const allocations = allocationRepositoryMock({
      findInvoice: jest.fn().mockResolvedValue(invoice({ outstandingAmount: "50" as never }))
    });
    const { service } = serviceFixture(paymentRepositoryMock(), allocations);

    await service.allocate(context, paymentId, {
      invoiceId,
      amount: 50,
      expectedPaymentVersion: 1,
      expectedInvoiceVersion: 1
    });

    expect(allocations.updateInvoiceBalance).toHaveBeenCalledWith(
      hospitalId,
      invoiceId,
      1,
      expect.objectContaining({ status: InvoiceStatus.PAID, outstandingAmount: 0 })
    );
  });

  it("blocks duplicate payment allocation to the same invoice", async () => {
    const { service } = serviceFixture(
      paymentRepositoryMock(),
      allocationRepositoryMock({ countForPaymentInvoice: jest.fn().mockResolvedValue(1) })
    );

    await expect(
      service.allocate(context, paymentId, {
        invoiceId,
        amount: 50,
        expectedPaymentVersion: 1,
        expectedInvoiceVersion: 1
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("blocks over allocation against invoice outstanding", async () => {
    const { service } = serviceFixture();

    await expect(
      service.allocate(context, paymentId, {
        invoiceId,
        amount: 150,
        expectedPaymentVersion: 1,
        expectedInvoiceVersion: 1
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });
});
