import type {
  DoctorProfile,
  Encounter,
  Hospital,
  MedicalRecord,
  Patient,
  Prescription,
  PrescriptionItem,
  Prisma
} from "@prisma/client";
import type { TransactionClient } from "../../src/database/transaction";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../src/shared/errors/app-error";
import { PRESCRIPTION_STATUS } from "../../src/modules/prescriptions/prescriptions.constants";
import {
  PrescriptionService,
  type PrescriptionServiceContext
} from "../../src/modules/prescriptions/prescriptions.service";
import type {
  PrescriptionsRepository,
  PrescriptionWithItems
} from "../../src/modules/prescriptions/prescriptions.repository.interface";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const patientId = "22222222-2222-4222-8222-222222222222";
const doctorId = "33333333-3333-4333-8333-333333333333";
const prescriptionId = "44444444-4444-4444-8444-444444444444";
const userId = "55555555-5555-4555-8555-555555555555";

const context: PrescriptionServiceContext = {
  actorUserId: userId,
  hospitalId
};

function prescription(overrides: Partial<Prescription> = {}): Prescription {
  return {
    id: prescriptionId,
    hospitalId,
    prescriptionNumber: "RX2026000001",
    patientId,
    doctorId,
    encounterId: null,
    medicalRecordId: null,
    status: PRESCRIPTION_STATUS.ACTIVE,
    notes: null,
    prescribedAt: new Date("2026-07-20T09:00:00.000Z"),
    createdBy: userId,
    createdAt: new Date("2026-07-20T09:00:00.000Z"),
    updatedAt: new Date("2026-07-20T09:00:00.000Z"),
    cancelledAt: null,
    cancelledBy: null,
    cancellationReason: null,
    version: 1,
    deletedAt: null,
    deletedBy: null,
    ...overrides
  };
}

function item(overrides: Partial<PrescriptionItem> = {}): PrescriptionItem {
  return {
    id: "66666666-6666-4666-8666-666666666666",
    prescriptionId,
    lineNumber: 1,
    medicineId: null,
    medicineName: "Paracetamol",
    dosage: "500mg",
    frequency: "BID",
    duration: "3 days",
    quantity: null,
    instructions: null,
    dispensedQuantity: "0" as unknown as PrescriptionItem["dispensedQuantity"],
    createdAt: new Date("2026-07-20T09:00:00.000Z"),
    updatedAt: new Date("2026-07-20T09:00:00.000Z"),
    ...overrides
  };
}

function prescriptionWithItems(overrides: Partial<Prescription> = {}): PrescriptionWithItems {
  return { ...prescription(overrides), items: [item()] };
}

function repositoryMock(
  overrides: Partial<Record<keyof PrescriptionsRepository, jest.Mock>> = {}
): jest.Mocked<PrescriptionsRepository> {
  return {
    create: jest.fn().mockResolvedValue(prescriptionWithItems()),
    findById: jest.fn().mockResolvedValue(prescriptionWithItems()),
    findByPrescriptionNumber: jest.fn().mockResolvedValue(prescriptionWithItems()),
    findByPatient: jest
      .fn()
      .mockResolvedValue({ content: [prescriptionWithItems()], totalElements: 1 }),
    list: jest.fn().mockResolvedValue({ content: [prescriptionWithItems()], totalElements: 1 }),
    findEditable: jest.fn().mockResolvedValue(prescriptionWithItems()),
    update: jest.fn().mockResolvedValue(prescriptionWithItems({ version: 2 })),
    cancel: jest
      .fn()
      .mockResolvedValue(prescriptionWithItems({ status: PRESCRIPTION_STATUS.CANCELLED })),
    exists: jest.fn(),
    existsByPrescriptionNumber: jest.fn(),
    generatePrescriptionNumber: jest.fn().mockResolvedValue("RX2026000001"),
    ...overrides
  };
}

function referencesMock(
  overrides: {
    readonly hospital?: Hospital | null;
    readonly patient?: Patient | null;
    readonly doctor?: Partial<DoctorProfile> | null;
    readonly encounter?: Encounter | null;
    readonly medicalRecord?: MedicalRecord | null;
  } = {}
) {
  return {
    hospitals: {
      findById: jest
        .fn()
        .mockResolvedValue("hospital" in overrides ? overrides.hospital : { id: hospitalId })
    },
    patients: {
      findById: jest
        .fn()
        .mockResolvedValue("patient" in overrides ? overrides.patient : { id: patientId })
    },
    doctors: {
      findById: jest
        .fn()
        .mockResolvedValue(
          "doctor" in overrides ? overrides.doctor : { id: doctorId, active: true }
        )
    },
    encounters: {
      findById: jest.fn().mockResolvedValue("encounter" in overrides ? overrides.encounter : null)
    },
    medicalRecords: {
      findById: jest
        .fn()
        .mockResolvedValue("medicalRecord" in overrides ? overrides.medicalRecord : null)
    }
  };
}

function transactionRunnerSpy(client: TransactionClient = {} as TransactionClient) {
  const spy = jest.fn();
  const runner = async <TResult>(
    operation: (transactionClient: TransactionClient) => Promise<TResult>
  ): Promise<TResult> => {
    spy();
    return operation(client);
  };
  return { runner, spy, client };
}

function serviceFixture(repository = repositoryMock(), references = referencesMock()) {
  const transaction = transactionRunnerSpy();
  const factory = jest.fn().mockReturnValue(repository);
  const service = new PrescriptionService(factory, references, transaction.runner);
  return { service, repository, references, transaction, factory };
}

const createInput = {
  patientId,
  doctorId,
  notes: "After meals",
  items: [
    {
      lineNumber: 1,
      medicineName: "Paracetamol",
      quantity: 10,
      dispensedQuantity: 99
    }
  ]
};

describe("prescription service", () => {
  it("creates a prescription in one transaction using repository number generation", async () => {
    const { service, repository, transaction, factory } = serviceFixture();

    const result = await service.createPrescription(context, createInput);

    expect(result.prescriptionNumber).toBe("RX2026000001");
    expect(transaction.spy).toHaveBeenCalledTimes(1);
    expect(factory).toHaveBeenCalledWith(transaction.client);
    expect(repository.generatePrescriptionNumber.mock.calls).toEqual([[hospitalId]]);
    const createCalls = repository.create.mock.calls as readonly (readonly [
      Prisma.PrescriptionCreateInput
    ])[];
    const data = createCalls[0]?.[0];
    if (!data) throw new Error("Expected create call");
    expect(data).toMatchObject({
      prescriptionNumber: "RX2026000001",
      status: PRESCRIPTION_STATUS.ACTIVE,
      hospital: { connect: { id: hospitalId } },
      creator: { connect: { id: userId } }
    });
    const itemCreate = data.items as { readonly create: readonly Record<string, unknown>[] };
    expect(itemCreate.create[0]).not.toHaveProperty("dispensedQuantity");
  });

  it("propagates create failures so the transaction runner can roll back", async () => {
    const repository = repositoryMock({
      create: jest.fn().mockRejectedValue(new Error("create failed"))
    });
    const { service, transaction } = serviceFixture(repository);

    await expect(service.createPrescription(context, createInput)).rejects.toThrow("create failed");
    expect(transaction.spy).toHaveBeenCalledTimes(1);
    expect(repository.generatePrescriptionNumber.mock.calls).toHaveLength(1);
  });

  it("rejects invalid patient and doctor references", async () => {
    await expect(
      serviceFixture(
        repositoryMock(),
        referencesMock({ patient: null })
      ).service.createPrescription(context, createInput)
    ).rejects.toBeInstanceOf(NotFoundError);

    await expect(
      serviceFixture(repositoryMock(), referencesMock({ doctor: null })).service.createPrescription(
        context,
        createInput
      )
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("validates missing items, invalid quantity, and duplicate line numbers", async () => {
    const { service } = serviceFixture();

    await expect(
      service.createPrescription(context, { ...createInput, items: [] })
    ).rejects.toBeInstanceOf(BusinessRuleError);
    await expect(
      service.createPrescription(context, {
        ...createInput,
        items: [{ lineNumber: 1, medicineName: "Paracetamol", quantity: 0 }]
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);
    await expect(
      service.createPrescription(context, {
        ...createInput,
        items: [
          { lineNumber: 1, medicineName: "Paracetamol" },
          { lineNumber: 1, medicineName: "Ibuprofen" }
        ]
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("returns prescriptions using hospital-scoped repository lookups", async () => {
    const { service, repository } = serviceFixture();

    await service.getPrescription(context, prescriptionId);
    await service.getPrescriptionByNumber(context, "RX2026000001");

    expect(repository.findById.mock.calls).toEqual([[hospitalId, prescriptionId]]);
    expect(repository.findByPrescriptionNumber.mock.calls).toEqual([[hospitalId, "RX2026000001"]]);
  });

  it("returns patient prescription history with tenant scope", async () => {
    const { service, repository } = serviceFixture();

    const result = await service.getPatientPrescriptionHistory(context, {
      patientId,
      page: 0,
      size: 20
    });

    expect(result.totalElements).toBe(1);
    expect(repository.findByPatient.mock.calls).toEqual([
      [{ hospitalId, patientId, page: 0, size: 20 }]
    ]);
  });

  it("enforces optimistic locking for update operations", async () => {
    const repository = repositoryMock({
      findEditable: jest.fn().mockResolvedValue(prescriptionWithItems({ version: 4 }))
    });
    const { service } = serviceFixture(repository);

    await expect(
      service.updatePrescription(context, prescriptionId, { expectedVersion: 3, notes: "Updated" })
    ).rejects.toBeInstanceOf(ConflictError);
    expect(repository.update.mock.calls).toHaveLength(0);
  });

  it("allows draft to active and rejects active to draft", async () => {
    const draftRepository = repositoryMock({
      findEditable: jest
        .fn()
        .mockResolvedValue(prescriptionWithItems({ status: PRESCRIPTION_STATUS.DRAFT }))
    });
    await serviceFixture(draftRepository).service.updatePrescription(context, prescriptionId, {
      expectedVersion: 1,
      status: PRESCRIPTION_STATUS.ACTIVE
    });
    expect(draftRepository.update.mock.calls).toHaveLength(1);

    await expect(
      serviceFixture().service.updatePrescription(context, prescriptionId, {
        expectedVersion: 1,
        status: PRESCRIPTION_STATUS.DRAFT
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("rejects cancelled prescriptions during update", async () => {
    const repository = repositoryMock({ findEditable: jest.fn().mockResolvedValue(null) });
    const { service } = serviceFixture(repository);

    await expect(
      service.updatePrescription(context, prescriptionId, { expectedVersion: 1, notes: "Updated" })
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("validates cancellation and persists server-owned cancellation fields", async () => {
    const { service, repository } = serviceFixture();

    await expect(
      service.cancelPrescription(context, prescriptionId, {
        expectedVersion: 1,
        cancellationReason: ""
      })
    ).rejects.toBeInstanceOf(BusinessRuleError);

    await service.cancelPrescription(context, prescriptionId, {
      expectedVersion: 1,
      cancellationReason: "Entered in error"
    });

    const calls = repository.cancel.mock.calls as unknown as readonly [
      readonly [string, string, number, Prisma.PrescriptionUpdateInput]
    ];
    const data = calls[0][3];
    expect(calls[0]).toMatchObject([
      hospitalId,
      prescriptionId,
      1,
      {
        canceller: { connect: { id: userId } },
        cancellationReason: "Entered in error"
      }
    ]);
    expect(data.cancelledAt).toBeInstanceOf(Date);
    expect(data).not.toHaveProperty("deletedAt");
  });

  it("rejects already cancelled prescriptions", async () => {
    const repository = repositoryMock({
      findById: jest
        .fn()
        .mockResolvedValue(prescriptionWithItems({ status: PRESCRIPTION_STATUS.CANCELLED }))
    });
    const { service } = serviceFixture(repository);

    await expect(
      service.cancelPrescription(context, prescriptionId, {
        expectedVersion: 1,
        cancellationReason: "Duplicate"
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });
});
