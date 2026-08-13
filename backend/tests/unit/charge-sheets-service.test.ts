import { BillingSourceModule, ChargeSheetStatus, PatientChargeStatus } from "@prisma/client";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../src/shared/errors/app-error";
import { ChargeSheetsService } from "../../src/modules/billing/charge-sheets.service";
import type {
  ChargeSheetsRepository,
  ChargeSheetWithDetails,
  ServiceVersionWithService
} from "../../src/modules/billing/charge-sheets.repository.interface";
import type { ChargeSheetServiceContext } from "../../src/modules/billing/charge-sheets.types";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const chargeSheetId = "22222222-2222-4222-8222-222222222222";
const patientId = "33333333-3333-4333-8333-333333333333";
const userId = "44444444-4444-4444-8444-444444444444";
const serviceVersionId = "55555555-5555-4555-8555-555555555555";

const context: ChargeSheetServiceContext = { hospitalId, actorUserId: userId };

function serviceVersion(): ServiceVersionWithService {
  return {
    id: serviceVersionId,
    serviceId: "66666666-6666-4666-8666-666666666666",
    versionNumber: 1,
    effectiveFrom: new Date("2026-07-24T00:00:00.000Z"),
    effectiveTo: null,
    price: "100" as never,
    unit: "each",
    approvalStatus: "APPROVED",
    pricingRuleId: null,
    discountRuleId: null,
    taxId: null,
    createdBy: userId,
    updatedBy: null,
    createdAt: new Date("2026-07-24T00:00:00.000Z"),
    updatedAt: new Date("2026-07-24T00:00:00.000Z"),
    version: 1,
    service: {
      id: "66666666-6666-4666-8666-666666666666",
      serviceCode: "LAB-CBC",
      serviceName: "CBC",
      category: "LAB",
      status: "ACTIVE"
    },
    tax: null,
    discountRule: null
  };
}

function chargeSheet(overrides: Partial<ChargeSheetWithDetails> = {}): ChargeSheetWithDetails {
  return {
    id: chargeSheetId,
    hospitalId,
    chargeSheetNumber: "CS2026000001",
    patientId,
    sourceDepartmentId: null,
    sourceModule: BillingSourceModule.LABORATORY,
    sourceReference: null,
    status: ChargeSheetStatus.DRAFT,
    verifiedBy: null,
    verifiedAt: null,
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
      phone: "9999999999",
      dateOfBirth: new Date("2000-01-01T00:00:00.000Z"),
      genderCode: "FEMALE",
      status: "active"
    },
    charges: [
      {
        id: "77777777-7777-4777-8777-777777777777",
        hospitalId,
        chargeSheetId,
        patientId,
        serviceVersionId,
        chargeNumber: "CHG2026000001",
        sourceModule: BillingSourceModule.LABORATORY,
        sourceReference: null,
        serviceSnapshot: {},
        quantity: "1" as never,
        amount: "100" as never,
        status: PatientChargeStatus.DRAFT,
        postingStatus: "NOT_POSTED",
        invoiceCoverageStatus: "NOT_INVOICED",
        verifiedBy: null,
        verifiedAt: null,
        postedBy: null,
        postedAt: null,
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

function repositoryMock(overrides: Partial<Record<keyof ChargeSheetsRepository, jest.Mock>> = {}) {
  return {
    create: jest.fn().mockResolvedValue(chargeSheet()),
    findById: jest.fn().mockResolvedValue(chargeSheet()),
    search: jest.fn().mockResolvedValue({ content: [chargeSheet()], totalElements: 1 }),
    updateDraft: jest.fn().mockResolvedValue(chargeSheet({ version: 2 })),
    updateStatus: jest
      .fn()
      .mockResolvedValue(chargeSheet({ status: ChargeSheetStatus.SUBMITTED, version: 2 })),
    softDelete: jest
      .fn()
      .mockResolvedValue(chargeSheet({ status: ChargeSheetStatus.CANCELLED, version: 2 })),
    countInvoiceLines: jest.fn().mockResolvedValue(0),
    findServiceVersions: jest.fn().mockResolvedValue([serviceVersion()]),
    generateChargeSheetNumber: jest.fn().mockResolvedValue("CS2026000001"),
    generatePatientChargeNumber: jest.fn().mockResolvedValue("CHG2026000001"),
    ...overrides
  } satisfies Record<keyof ChargeSheetsRepository, jest.Mock>;
}

function serviceFixture(repository = repositoryMock()) {
  const references = {
    patients: { findById: jest.fn().mockResolvedValue({ id: patientId }) },
    departments: {
      findById: jest.fn().mockResolvedValue({ id: "88888888-8888-4888-8888-888888888888" })
    },
    pfas: {
      findByPatientId: jest
        .fn()
        .mockResolvedValue({ id: "99999999-9999-4999-8999-999999999999", status: "ACTIVE" })
    }
  };
  const service = new ChargeSheetsService(
    () => repository,
    references,
    async (operation) => operation(undefined as never)
  );
  return { service, repository, references };
}

describe("charge sheets service", () => {
  it("creates a draft charge sheet with generated sheet and charge numbers", async () => {
    const repository = repositoryMock();
    const { service } = serviceFixture(repository);

    await service.create(context, {
      patientId,
      sourceModule: BillingSourceModule.LABORATORY,
      items: [{ serviceVersionId, quantity: 2 }]
    });

    expect(repository.generateChargeSheetNumber).toHaveBeenCalledWith(hospitalId);
    expect(repository.generatePatientChargeNumber).toHaveBeenCalledWith(hospitalId);
    const createMock = repository.create as jest.MockedFunction<ChargeSheetsRepository["create"]>;
    const createInput = createMock.mock.calls[0]?.[0];
    expect(createInput).toMatchObject({
      chargeSheetNumber: "CS2026000001",
      status: ChargeSheetStatus.DRAFT
    });
    expect(createInput?.charges).toBeDefined();
  });

  it("requires an active PFA for create", async () => {
    const { service } = serviceFixture();
    const missingPfaService = new ChargeSheetsService(
      () => repositoryMock(),
      {
        patients: { findById: jest.fn().mockResolvedValue({ id: patientId }) },
        departments: { findById: jest.fn() },
        pfas: { findByPatientId: jest.fn().mockResolvedValue(null) }
      },
      async (operation) => operation(undefined as never)
    );

    await expect(
      missingPfaService.create(context, {
        patientId,
        sourceModule: BillingSourceModule.LABORATORY,
        items: [{ serviceVersionId, quantity: 1 }]
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
    await expect(service.get(context, chargeSheetId)).resolves.toMatchObject({ id: chargeSheetId });
  });

  it("prevents duplicate charge items", async () => {
    const { service } = serviceFixture();

    await expect(
      service.create(context, {
        patientId,
        sourceModule: BillingSourceModule.LABORATORY,
        items: [
          { serviceVersionId, quantity: 1 },
          { serviceVersionId, quantity: 2 }
        ]
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("blocks update after draft", async () => {
    const { service } = serviceFixture(
      repositoryMock({
        findById: jest.fn().mockResolvedValue(chargeSheet({ status: ChargeSheetStatus.SUBMITTED }))
      })
    );

    await expect(
      service.update(context, chargeSheetId, {
        expectedVersion: 1,
        items: [{ serviceVersionId, quantity: 1 }]
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("submits draft charge sheet with optimistic locking", async () => {
    const repository = repositoryMock();
    const { service } = serviceFixture(repository);

    await service.submit(context, chargeSheetId, { expectedVersion: 1 });

    expect(repository.updateStatus).toHaveBeenCalledWith(
      hospitalId,
      chargeSheetId,
      1,
      expect.objectContaining({ status: ChargeSheetStatus.SUBMITTED, updatedBy: userId })
    );
  });

  it("blocks invalid lifecycle transitions", async () => {
    const { service } = serviceFixture(
      repositoryMock({
        findById: jest.fn().mockResolvedValue(chargeSheet({ status: ChargeSheetStatus.DRAFT }))
      })
    );

    await expect(
      service.verify(context, chargeSheetId, { expectedVersion: 1 })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("blocks missing service versions", async () => {
    const { service } = serviceFixture(
      repositoryMock({ findServiceVersions: jest.fn().mockResolvedValue([]) })
    );

    await expect(
      service.create(context, {
        patientId,
        sourceModule: BillingSourceModule.LABORATORY,
        items: [{ serviceVersionId, quantity: 1 }]
      })
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
