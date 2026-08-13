import type { Prescription, PrescriptionItem } from "@prisma/client";
import { prisma } from "../../src/database/prisma";
import { PrismaPrescriptionsRepository } from "../../src/modules/prescriptions/prescriptions.repository";
import { PRESCRIPTION_STATUS } from "../../src/modules/prescriptions/prescriptions.constants";
import { NUMBER_SEQUENCE_ENTITIES } from "../../src/shared/number-generator/number-generator.constants";

jest.mock("../../src/database/prisma", () => ({
  prisma: {
    $transaction: jest.fn(),
    prescription: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      update: jest.fn()
    }
  }
}));

interface PrismaPrescriptionMock {
  readonly create: jest.Mock;
  readonly findFirst: jest.Mock;
  readonly findMany: jest.Mock;
  readonly count: jest.Mock;
  readonly update: jest.Mock;
}

interface PrismaMock {
  readonly $transaction: jest.Mock;
  readonly prescription: PrismaPrescriptionMock;
}

interface PrismaCall {
  readonly data?: unknown;
  readonly where?: unknown;
  readonly include?: Record<string, unknown>;
  readonly skip?: number;
  readonly take?: number;
  readonly orderBy?: unknown;
}

const mockedPrisma = prisma as unknown as PrismaMock;
const hospitalId = "11111111-1111-4111-8111-111111111111";
const prescriptionId = "22222222-2222-4222-8222-222222222222";
const patientId = "33333333-3333-4333-8333-333333333333";
const doctorId = "44444444-4444-4444-8444-444444444444";
const userId = "55555555-5555-4555-8555-555555555555";

function prescription(overrides: Partial<Prescription> = {}): Prescription {
  return {
    id: prescriptionId,
    hospitalId,
    prescriptionNumber: "RX2026000001",
    patientId,
    doctorId,
    encounterId: null,
    medicalRecordId: null,
    status: PRESCRIPTION_STATUS.DRAFT,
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

function prescriptionItem(overrides: Partial<PrescriptionItem> = {}): PrescriptionItem {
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

interface NumberGeneratorMock {
  readonly generate: jest.Mock;
}

function numberGeneratorMock(): NumberGeneratorMock {
  return {
    generate: jest.fn().mockResolvedValue("RX2026000001")
  };
}

function firstCall(mock: jest.Mock): PrismaCall {
  const calls = mock.mock.calls as unknown as readonly (readonly [PrismaCall])[];
  const call = calls[0]?.[0];
  if (!call) throw new Error("Expected Prisma call");
  return call;
}

describe("prescriptions repository", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("creates prescriptions with include graph and no business validation", async () => {
    const record = { ...prescription(), items: [prescriptionItem()] };
    mockedPrisma.prescription.create.mockResolvedValueOnce(record);
    const repository = new PrismaPrescriptionsRepository();

    const result = await repository.create({
      hospital: { connect: { id: hospitalId } },
      patient: { connect: { id: patientId } },
      doctor: { connect: { id: doctorId } },
      creator: { connect: { id: userId } },
      prescriptionNumber: "RX2026000001",
      items: {
        create: [{ lineNumber: 1, medicineName: "Paracetamol" }]
      }
    });

    expect(result.id).toBe(prescriptionId);
    const call = firstCall(mockedPrisma.prescription.create);
    expect(call.data).toMatchObject({ prescriptionNumber: "RX2026000001" });
    expect(call.include).toHaveProperty("items");
  });

  it("finds prescriptions by tenant scoped id with required relations", async () => {
    mockedPrisma.prescription.findFirst.mockResolvedValueOnce(null);
    const repository = new PrismaPrescriptionsRepository();

    await repository.findById(hospitalId, prescriptionId);

    const call = firstCall(mockedPrisma.prescription.findFirst);
    expect(call.where).toEqual({ id: prescriptionId, hospitalId, deletedAt: null });
    expect(call.include).toHaveProperty("items");
    expect(call.include).toHaveProperty("patient");
    expect(call.include).toHaveProperty("doctor");
    expect(call.include).toHaveProperty("medicalRecord");
    expect(call.include).toHaveProperty("encounter");
    expect(call.include).toHaveProperty("hospital");
  });

  it("finds prescriptions by tenant scoped prescription number", async () => {
    mockedPrisma.prescription.findFirst.mockResolvedValueOnce(null);
    const repository = new PrismaPrescriptionsRepository();

    await repository.findByPrescriptionNumber(hospitalId, "RX2026000001");

    expect(firstCall(mockedPrisma.prescription.findFirst).where).toEqual({
      hospitalId,
      prescriptionNumber: "RX2026000001",
      deletedAt: null
    });
  });

  it("lists patient prescriptions with tenant, patient, status, date, pagination, and sorting", async () => {
    mockedPrisma.prescription.findMany.mockResolvedValueOnce([]);
    mockedPrisma.prescription.count.mockResolvedValueOnce(0);
    mockedPrisma.$transaction.mockImplementationOnce(
      async (operations: readonly Promise<unknown>[]) => Promise.all(operations)
    );
    const repository = new PrismaPrescriptionsRepository();
    const dateFrom = new Date("2026-07-01T00:00:00.000Z");
    const dateTo = new Date("2026-07-31T00:00:00.000Z");

    const result = await repository.findByPatient({
      hospitalId,
      patientId,
      status: PRESCRIPTION_STATUS.ACTIVE,
      dateFrom,
      dateTo,
      page: 2,
      size: 25
    });

    expect(result.totalElements).toBe(0);
    const call = firstCall(mockedPrisma.prescription.findMany);
    expect(call.where).toMatchObject({
      hospitalId,
      patientId,
      status: PRESCRIPTION_STATUS.ACTIVE,
      deletedAt: null,
      prescribedAt: { gte: dateFrom, lte: dateTo }
    });
    expect(call.skip).toBe(50);
    expect(call.take).toBe(25);
    expect(call.orderBy).toEqual({ prescribedAt: "desc" });
  });

  it("lists prescriptions with optional doctor filter", async () => {
    mockedPrisma.prescription.findMany.mockResolvedValueOnce([]);
    mockedPrisma.prescription.count.mockResolvedValueOnce(0);
    mockedPrisma.$transaction.mockImplementationOnce(
      async (operations: readonly Promise<unknown>[]) => Promise.all(operations)
    );
    const repository = new PrismaPrescriptionsRepository();

    await repository.list({ hospitalId, doctorId, page: 0, size: 10 });

    const call = firstCall(mockedPrisma.prescription.findMany);
    expect(call.where).toMatchObject({ hospitalId, doctorId, deletedAt: null });
    expect(call.skip).toBe(0);
    expect(call.take).toBe(10);
  });

  it("finds editable prescriptions without returning cancelled records", async () => {
    mockedPrisma.prescription.findFirst.mockResolvedValueOnce(null);
    const repository = new PrismaPrescriptionsRepository();

    await repository.findEditable(hospitalId, prescriptionId);

    expect(firstCall(mockedPrisma.prescription.findFirst).where).toEqual({
      id: prescriptionId,
      hospitalId,
      deletedAt: null,
      status: { in: [PRESCRIPTION_STATUS.DRAFT, PRESCRIPTION_STATUS.ACTIVE] }
    });
  });

  it("updates prescriptions with tenant scoped where and version increment", async () => {
    mockedPrisma.prescription.update.mockResolvedValueOnce({
      ...prescription({ version: 2 }),
      items: []
    });
    const repository = new PrismaPrescriptionsRepository();

    await repository.update(hospitalId, prescriptionId, 1, { notes: "Updated" });

    const call = firstCall(mockedPrisma.prescription.update);
    expect(call.where).toEqual({ id: prescriptionId, hospitalId, version: 1 });
    expect(call.data).toEqual({ notes: "Updated", version: { increment: 1 } });
  });

  it("cancels prescriptions without physical deletion", async () => {
    const cancelledAt = new Date("2026-07-20T10:00:00.000Z");
    mockedPrisma.prescription.update.mockResolvedValueOnce({
      ...prescription({ status: PRESCRIPTION_STATUS.CANCELLED }),
      items: []
    });
    const repository = new PrismaPrescriptionsRepository();

    await repository.cancel(hospitalId, prescriptionId, 1, {
      cancelledAt,
      canceller: { connect: { id: userId } },
      cancellationReason: "Entered in error"
    });

    const call = firstCall(mockedPrisma.prescription.update);
    expect(call.where).toEqual({ id: prescriptionId, hospitalId, version: 1 });
    expect(call.data).toMatchObject({
      status: PRESCRIPTION_STATUS.CANCELLED,
      cancelledAt,
      canceller: { connect: { id: userId } },
      cancellationReason: "Entered in error"
    });
    expect(mockedPrisma.prescription).not.toHaveProperty("delete");
  });

  it("checks existence with tenant and soft delete filters", async () => {
    mockedPrisma.prescription.count.mockResolvedValueOnce(1);
    const repository = new PrismaPrescriptionsRepository();

    const result = await repository.exists(hospitalId, prescriptionId);

    expect(result).toBe(true);
    expect(mockedPrisma.prescription.count).toHaveBeenCalledWith({
      where: { hospitalId, id: prescriptionId, deletedAt: null }
    });
  });

  it("checks prescription number existence with tenant and soft delete filters", async () => {
    mockedPrisma.prescription.count.mockResolvedValueOnce(0);
    const repository = new PrismaPrescriptionsRepository();

    const result = await repository.existsByPrescriptionNumber(hospitalId, "RX2026000001");

    expect(result).toBe(false);
    expect(mockedPrisma.prescription.count).toHaveBeenCalledWith({
      where: { hospitalId, prescriptionNumber: "RX2026000001", deletedAt: null }
    });
  });

  it("delegates prescription numbering to the shared number generator", async () => {
    const numberGenerator = numberGeneratorMock();
    const repository = new PrismaPrescriptionsRepository(prisma, numberGenerator);

    const result = await repository.generatePrescriptionNumber(hospitalId);

    expect(result).toBe("RX2026000001");
    expect(numberGenerator.generate).toHaveBeenCalledWith(
      hospitalId,
      NUMBER_SEQUENCE_ENTITIES.PRESCRIPTION,
      "RX",
      {}
    );
  });
});
