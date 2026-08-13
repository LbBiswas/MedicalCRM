import {
  BillingSourceModule,
  ChargeSheetStatus,
  InvoiceStatus,
  PatientChargeStatus
} from "@prisma/client";
import { BusinessRuleError, ConflictError } from "../../src/shared/errors/app-error";
import { InvoicesService } from "../../src/modules/billing/invoices.service";
import type {
  ChargeSheetForInvoice,
  InvoiceLineRepository,
  InvoiceRepository,
  InvoiceWithDetails
} from "../../src/modules/billing/invoices.repository.interface";
import type { InvoiceServiceContext } from "../../src/modules/billing/invoices.types";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const invoiceId = "22222222-2222-4222-8222-222222222222";
const chargeSheetId = "33333333-3333-4333-8333-333333333333";
const patientId = "44444444-4444-4444-8444-444444444444";
const pfaId = "55555555-5555-4555-8555-555555555555";
const userId = "66666666-6666-4666-8666-666666666666";
const chargeId = "77777777-7777-4777-8777-777777777777";

const context: InvoiceServiceContext = { hospitalId, actorUserId: userId };

function invoice(overrides: Partial<InvoiceWithDetails> = {}): InvoiceWithDetails {
  return {
    id: invoiceId,
    hospitalId,
    pfaId,
    patientId,
    invoiceNumber: "INV2026000001",
    status: InvoiceStatus.PENDING,
    invoiceDate: new Date("2026-07-24T00:00:00.000Z"),
    grossAmount: "100" as never,
    discountAmount: "0" as never,
    taxAmount: "0" as never,
    netPayableAmount: "100" as never,
    paidAmount: "0" as never,
    outstandingAmount: "100" as never,
    finalizedBy: userId,
    finalizedAt: new Date("2026-07-24T00:00:00.000Z"),
    cancellationReason: null,
    cancelledBy: null,
    cancelledAt: null,
    createdBy: userId,
    updatedBy: userId,
    deletedAt: null,
    createdAt: new Date("2026-07-24T00:00:00.000Z"),
    updatedAt: new Date("2026-07-24T00:00:00.000Z"),
    version: 1,
    patient: {
      id: patientId,
      patientId: "PAT2026000001",
      firstName: "Ani",
      lastName: "Test",
      phone: "9999999999"
    },
    lines: [
      {
        id: "88888888-8888-4888-8888-888888888888",
        invoiceId,
        chargeId,
        lineNumber: 1,
        serviceSnapshot: { serviceName: "CBC" },
        quantity: "1" as never,
        lineAmount: "100" as never,
        discountAmount: "0" as never,
        taxAmount: "0" as never,
        createdAt: new Date("2026-07-24T00:00:00.000Z"),
        updatedAt: new Date("2026-07-24T00:00:00.000Z")
      }
    ],
    ...overrides
  };
}

function postedChargeSheet(overrides: Partial<ChargeSheetForInvoice> = {}): ChargeSheetForInvoice {
  return {
    id: chargeSheetId,
    hospitalId,
    chargeSheetNumber: "CS2026000001",
    patientId,
    sourceDepartmentId: null,
    sourceModule: BillingSourceModule.LABORATORY,
    sourceReference: null,
    status: ChargeSheetStatus.POSTED,
    verifiedBy: userId,
    verifiedAt: new Date("2026-07-24T00:00:00.000Z"),
    cancellationReason: null,
    cancelledBy: null,
    cancelledAt: null,
    createdBy: userId,
    updatedBy: userId,
    deletedAt: null,
    createdAt: new Date("2026-07-24T00:00:00.000Z"),
    updatedAt: new Date("2026-07-24T00:00:00.000Z"),
    version: 3,
    charges: [
      {
        id: chargeId,
        hospitalId,
        chargeSheetId,
        patientId,
        serviceVersionId: null,
        chargeNumber: "CHG2026000001",
        sourceModule: BillingSourceModule.LABORATORY,
        sourceReference: null,
        serviceSnapshot: { serviceName: "CBC" },
        quantity: "1" as never,
        amount: "100" as never,
        status: PatientChargeStatus.POSTED,
        postingStatus: "POSTED",
        invoiceCoverageStatus: "NOT_INVOICED",
        verifiedBy: userId,
        verifiedAt: new Date("2026-07-24T00:00:00.000Z"),
        postedBy: userId,
        postedAt: new Date("2026-07-24T00:00:00.000Z"),
        cancellationReason: null,
        createdBy: userId,
        updatedBy: userId,
        deletedAt: null,
        createdAt: new Date("2026-07-24T00:00:00.000Z"),
        updatedAt: new Date("2026-07-24T00:00:00.000Z"),
        version: 1
      }
    ],
    ...overrides
  };
}

function invoiceRepositoryMock(
  overrides: Partial<Record<keyof InvoiceRepository, jest.Mock>> = {}
) {
  return {
    create: jest.fn().mockResolvedValue(invoice()),
    findById: jest.fn().mockResolvedValue(invoice()),
    findByIdentifier: jest.fn().mockResolvedValue(invoice()),
    search: jest.fn().mockResolvedValue({ content: [invoice()], totalElements: 1 }),
    updateStatus: jest.fn().mockResolvedValue(invoice({ status: InvoiceStatus.CANCELLED })),
    findChargeSheetForInvoice: jest.fn().mockResolvedValue(postedChargeSheet()),
    countActiveInvoicesForChargeSheet: jest.fn().mockResolvedValue(0),
    countFinancialActivity: jest.fn().mockResolvedValue(0),
    generateInvoiceNumber: jest.fn().mockResolvedValue("INV2026000001"),
    ...overrides
  } satisfies Record<keyof InvoiceRepository, jest.Mock>;
}

function lineRepositoryMock(
  overrides: Partial<Record<keyof InvoiceLineRepository, jest.Mock>> = {}
) {
  return {
    countByChargeIds: jest.fn().mockResolvedValue(0),
    ...overrides
  } satisfies Record<keyof InvoiceLineRepository, jest.Mock>;
}

function serviceFixture(
  invoices = invoiceRepositoryMock(),
  lines = lineRepositoryMock(),
  pfas = { findByPatientId: jest.fn().mockResolvedValue({ id: pfaId, status: "ACTIVE" }) }
) {
  const service = new InvoicesService(
    () => ({ invoices, lines }),
    pfas,
    async (operation) => operation(undefined as never)
  );
  return { service, invoices, lines, pfas };
}

describe("invoices service", () => {
  it("creates an invoice from a posted charge sheet using generated number and snapshots", async () => {
    const invoices = invoiceRepositoryMock();
    const { service } = serviceFixture(invoices);

    await service.createFromChargeSheet(context, { chargeSheetId });

    expect(invoices.generateInvoiceNumber).toHaveBeenCalledWith(hospitalId);
    const createMock = invoices.create as jest.MockedFunction<InvoiceRepository["create"]>;
    const createInput = createMock.mock.calls[0]?.[0];
    expect(createInput).toMatchObject({
      invoiceNumber: "INV2026000001",
      status: InvoiceStatus.PENDING,
      grossAmount: 100,
      netPayableAmount: 100,
      outstandingAmount: 100
    });
    expect(createInput?.lines).toBeDefined();
  });

  it("blocks invoice generation from non-posted charge sheets", async () => {
    const { service } = serviceFixture(
      invoiceRepositoryMock({
        findChargeSheetForInvoice: jest
          .fn()
          .mockResolvedValue(postedChargeSheet({ status: ChargeSheetStatus.VERIFIED }))
      })
    );

    await expect(service.createFromChargeSheet(context, { chargeSheetId })).rejects.toBeInstanceOf(
      ConflictError
    );
  });

  it("requires active PFA for invoice generation", async () => {
    const { service } = serviceFixture(invoiceRepositoryMock(), lineRepositoryMock(), {
      findByPatientId: jest.fn().mockResolvedValue(null)
    });

    await expect(service.createFromChargeSheet(context, { chargeSheetId })).rejects.toBeInstanceOf(
      BusinessRuleError
    );
  });

  it("prevents duplicate active invoices for a charge sheet", async () => {
    const { service } = serviceFixture(
      invoiceRepositoryMock({ countActiveInvoicesForChargeSheet: jest.fn().mockResolvedValue(1) })
    );

    await expect(service.createFromChargeSheet(context, { chargeSheetId })).rejects.toBeInstanceOf(
      ConflictError
    );
  });

  it("cancels pending invoices with expected version and reason", async () => {
    const invoices = invoiceRepositoryMock();
    const { service } = serviceFixture(invoices);

    await service.cancel(context, invoiceId, { expectedVersion: 1, reason: "Incorrect invoice" });

    expect(invoices.updateStatus).toHaveBeenCalledWith(
      hospitalId,
      invoiceId,
      1,
      expect.objectContaining({
        status: InvoiceStatus.CANCELLED,
        cancellationReason: "Incorrect invoice"
      })
    );
  });

  it("rejects void because invoice void is not an approved lifecycle state", async () => {
    const { service } = serviceFixture();

    await expect(
      service.voidInvoice(context, invoiceId, { expectedVersion: 1, reason: "Void requested" })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });
});
