import {
  PrismaEncounterRepository,
  PrismaMedicalRecordsRepository
} from "../../src/modules/medical-records/medical-records.repository";
import { prisma } from "../../src/database/prisma";

jest.mock("../../src/database/prisma", () => ({
  prisma: {
    $transaction: jest.fn(),
    encounter: {
      findMany: jest.fn(),
      count: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn()
    },
    medicalRecord: {
      findMany: jest.fn(),
      count: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn()
    }
  }
}));

interface PrismaMock {
  readonly $transaction: jest.Mock;
  readonly encounter: {
    readonly findMany: jest.Mock;
    readonly count: jest.Mock;
    readonly findFirst: jest.Mock;
    readonly create: jest.Mock;
    readonly update: jest.Mock;
  };
  readonly medicalRecord: {
    readonly findMany: jest.Mock;
    readonly count: jest.Mock;
    readonly findFirst: jest.Mock;
    readonly create: jest.Mock;
    readonly update: jest.Mock;
  };
}

const mockedPrisma = prisma as unknown as PrismaMock;

describe("Sprint 4A repository foundation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("searches encounters with hospital-scoped filters", async () => {
    mockedPrisma.encounter.findMany.mockResolvedValueOnce([]);
    mockedPrisma.encounter.count.mockResolvedValueOnce(0);
    mockedPrisma.$transaction.mockImplementationOnce(
      async (operations: readonly Promise<unknown>[]) => Promise.all(operations)
    );

    const repository = new PrismaEncounterRepository();
    const result = await repository.search({
      hospitalId: "hospital-id",
      patientId: "patient-id",
      status: "open",
      skip: 0,
      take: 20
    });

    expect(result.totalElements).toBe(0);
    const calls = mockedPrisma.encounter.findMany.mock.calls as Array<
      [
        {
          readonly where: {
            readonly hospitalId?: string;
            readonly patientId?: string;
            readonly status?: string;
          };
        }
      ]
    >;
    expect(calls[0]?.[0].where).toMatchObject({
      hospitalId: "hospital-id",
      patientId: "patient-id",
      status: "open"
    });
  });

  it("finds medical records by tenant scoped id", async () => {
    mockedPrisma.medicalRecord.findFirst.mockResolvedValueOnce(null);

    const repository = new PrismaMedicalRecordsRepository();
    const result = await repository.findById("hospital-id", "record-id");

    expect(result).toBeNull();
    expect(mockedPrisma.medicalRecord.findFirst).toHaveBeenCalledWith({
      where: { id: "record-id", hospitalId: "hospital-id" }
    });
  });

  it("creates medical records without business workflow logic", async () => {
    const record = {
      id: "record-id",
      hospitalId: "hospital-id",
      patientId: "patient-id",
      doctorId: "doctor-id",
      appointmentId: null,
      encounterId: null,
      recordType: "opd",
      diagnosis: "Diagnosis",
      treatment: "Treatment",
      notes: null,
      recordDate: new Date("2026-07-20T00:00:00.000Z"),
      status: "draft",
      version: 1,
      parentRecordId: null,
      lockedAt: null,
      createdBy: "user-id",
      createdAt: new Date("2026-07-20T09:00:00.000Z"),
      updatedAt: new Date("2026-07-20T09:00:00.000Z")
    };
    mockedPrisma.medicalRecord.create.mockResolvedValueOnce(record);

    const repository = new PrismaMedicalRecordsRepository();
    const result = await repository.create({
      hospital: { connect: { id: "hospital-id" } },
      patient: { connect: { id: "patient-id" } },
      doctor: { connect: { id: "doctor-id" } },
      creator: { connect: { id: "user-id" } },
      recordType: "opd",
      diagnosis: "Diagnosis",
      treatment: "Treatment",
      recordDate: new Date("2026-07-20T00:00:00.000Z")
    });

    expect(result.id).toBe("record-id");
    expect(mockedPrisma.medicalRecord.create).toHaveBeenCalled();
  });
});
