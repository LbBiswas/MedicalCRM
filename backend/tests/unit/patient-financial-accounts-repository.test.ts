import type { PatientFinancialAccount } from "@prisma/client";
import { PfaStatus } from "@prisma/client";
import { prisma } from "../../src/database/prisma";
import { PrismaPatientFinancialAccountsRepository } from "../../src/modules/billing/patient-financial-accounts.repository";
import { NUMBER_SEQUENCE_ENTITIES } from "../../src/shared/number-generator/number-generator.constants";

jest.mock("../../src/database/prisma", () => ({
  prisma: {
    $transaction: jest.fn(),
    patientFinancialAccount: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      update: jest.fn()
    },
    patientFinancialLedgerEntry: { count: jest.fn() },
    financialTransaction: { count: jest.fn() },
    invoice: { count: jest.fn() },
    payment: { count: jest.fn() },
    writeOff: { count: jest.fn() },
    badDebtClassification: { count: jest.fn() },
    collectionCase: { count: jest.fn() }
  }
}));

interface PrismaCall {
  readonly data?: unknown;
  readonly where?: unknown;
  readonly include?: Record<string, unknown>;
  readonly skip?: number;
  readonly take?: number;
  readonly orderBy?: unknown;
}

interface PrismaMock {
  readonly $transaction: jest.Mock;
  readonly patientFinancialAccount: {
    readonly create: jest.Mock;
    readonly findFirst: jest.Mock;
    readonly findMany: jest.Mock;
    readonly count: jest.Mock;
    readonly update: jest.Mock;
  };
  readonly patientFinancialLedgerEntry: { readonly count: jest.Mock };
  readonly financialTransaction: { readonly count: jest.Mock };
  readonly invoice: { readonly count: jest.Mock };
  readonly payment: { readonly count: jest.Mock };
  readonly writeOff: { readonly count: jest.Mock };
  readonly badDebtClassification: { readonly count: jest.Mock };
  readonly collectionCase: { readonly count: jest.Mock };
}

const mockedPrisma = prisma as unknown as PrismaMock;
const hospitalId = "11111111-1111-4111-8111-111111111111";
const pfaId = "22222222-2222-4222-8222-222222222222";
const patientId = "33333333-3333-4333-8333-333333333333";
const userId = "44444444-4444-4444-8444-444444444444";

function pfaRecord(overrides: Partial<PatientFinancialAccount> = {}): PatientFinancialAccount {
  return {
    id: pfaId,
    hospitalId,
    patientId,
    pfaNumber: "PFA2026000001",
    status: PfaStatus.ACTIVE,
    currentBalance: "0" as unknown as PatientFinancialAccount["currentBalance"],
    outstandingAmount: "0" as unknown as PatientFinancialAccount["outstandingAmount"],
    advanceBalance: "0" as unknown as PatientFinancialAccount["advanceBalance"],
    openedAt: new Date("2026-07-23T10:00:00.000Z"),
    closedAt: null,
    createdBy: userId,
    updatedBy: userId,
    deletedAt: null,
    createdAt: new Date("2026-07-23T10:00:00.000Z"),
    updatedAt: new Date("2026-07-23T10:00:00.000Z"),
    version: 1,
    ...overrides
  };
}

function firstCall(mock: jest.Mock): PrismaCall {
  const calls = mock.mock.calls as unknown as readonly (readonly [PrismaCall])[];
  const call = calls[0]?.[0];
  if (!call) throw new Error("Expected Prisma call");
  return call;
}

describe("patient financial accounts repository", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("creates accounts with patient include graph only", async () => {
    mockedPrisma.patientFinancialAccount.create.mockResolvedValueOnce(pfaRecord());
    const repository = new PrismaPatientFinancialAccountsRepository();

    await repository.create({
      hospital: { connect: { id: hospitalId } },
      patient: { connect: { id: patientId } },
      pfaNumber: "PFA2026000001",
      createdBy: userId
    });

    const call = firstCall(mockedPrisma.patientFinancialAccount.create);
    expect(call.data).toMatchObject({ pfaNumber: "PFA2026000001" });
    expect(call.include).toHaveProperty("patient");
  });

  it("finds by id using tenant and soft delete filters", async () => {
    mockedPrisma.patientFinancialAccount.findFirst.mockResolvedValueOnce(null);
    const repository = new PrismaPatientFinancialAccountsRepository();

    await repository.findById(hospitalId, pfaId);

    expect(firstCall(mockedPrisma.patientFinancialAccount.findFirst).where).toEqual({
      id: pfaId,
      hospitalId,
      deletedAt: null
    });
  });

  it("finds by patient using hospital and soft delete filters", async () => {
    mockedPrisma.patientFinancialAccount.findFirst.mockResolvedValueOnce(pfaRecord());
    const repository = new PrismaPatientFinancialAccountsRepository();

    await repository.findByPatientId(hospitalId, patientId);

    expect(firstCall(mockedPrisma.patientFinancialAccount.findFirst).where).toEqual({
      hospitalId,
      patientId,
      deletedAt: null
    });
  });

  it("finds active duplicate candidates for a patient and hospital", async () => {
    mockedPrisma.patientFinancialAccount.findFirst.mockResolvedValueOnce(pfaRecord());
    const repository = new PrismaPatientFinancialAccountsRepository();

    await repository.findDuplicateActiveByPatientId(hospitalId, patientId);

    expect(firstCall(mockedPrisma.patientFinancialAccount.findFirst).where).toEqual({
      hospitalId,
      patientId,
      status: PfaStatus.ACTIVE,
      deletedAt: null
    });
  });

  it("finds reusable active accounts with the same persistence filter", async () => {
    mockedPrisma.patientFinancialAccount.findFirst.mockResolvedValueOnce(pfaRecord());
    const repository = new PrismaPatientFinancialAccountsRepository();

    await repository.findReusableActiveByPatientId(hospitalId, patientId);

    expect(firstCall(mockedPrisma.patientFinancialAccount.findFirst).where).toEqual({
      hospitalId,
      patientId,
      status: PfaStatus.ACTIVE,
      deletedAt: null
    });
  });

  it("retrieves hospital accounts without soft-deleted records", async () => {
    mockedPrisma.patientFinancialAccount.findMany.mockResolvedValueOnce([pfaRecord()]);
    const repository = new PrismaPatientFinancialAccountsRepository();

    await repository.findByHospitalId(hospitalId);

    const call = firstCall(mockedPrisma.patientFinancialAccount.findMany);
    expect(call.where).toEqual({ hospitalId, deletedAt: null });
    expect(call.orderBy).toEqual({ createdAt: "desc" });
  });

  it("searches with backend pagination and patient search relations", async () => {
    mockedPrisma.patientFinancialAccount.findMany.mockResolvedValueOnce([]);
    mockedPrisma.patientFinancialAccount.count.mockResolvedValueOnce(0);
    mockedPrisma.$transaction.mockImplementationOnce(
      async (operations: readonly Promise<unknown>[]) => Promise.all(operations)
    );
    const repository = new PrismaPatientFinancialAccountsRepository();

    await repository.search({
      hospitalId,
      search: "Ani",
      page: 1,
      size: 25,
      sortBy: "pfaNumber",
      sortDirection: "asc"
    });

    const call = firstCall(mockedPrisma.patientFinancialAccount.findMany);
    expect(call.where).toMatchObject({ hospitalId, deletedAt: null });
    expect(call.skip).toBe(25);
    expect(call.take).toBe(25);
    expect(call.orderBy).toEqual({ pfaNumber: "asc" });
  });

  it("excludes soft-deleted records from search", async () => {
    mockedPrisma.patientFinancialAccount.findMany.mockResolvedValueOnce([]);
    mockedPrisma.patientFinancialAccount.count.mockResolvedValueOnce(0);
    mockedPrisma.$transaction.mockImplementationOnce(
      async (operations: readonly Promise<unknown>[]) => Promise.all(operations)
    );
    const repository = new PrismaPatientFinancialAccountsRepository();

    await repository.search({
      hospitalId,
      page: 0,
      size: 20
    });

    expect(firstCall(mockedPrisma.patientFinancialAccount.findMany).where).toMatchObject({
      hospitalId,
      deletedAt: null
    });
  });

  it("updates status using tenant scoped optimistic locking", async () => {
    mockedPrisma.patientFinancialAccount.update.mockResolvedValueOnce(pfaRecord({ version: 2 }));
    const repository = new PrismaPatientFinancialAccountsRepository();

    await repository.updateStatus(hospitalId, pfaId, 1, { status: PfaStatus.ON_HOLD });

    const call = firstCall(mockedPrisma.patientFinancialAccount.update);
    expect(call.where).toEqual({ id: pfaId, hospitalId, version: 1 });
    expect(call.data).toEqual({ status: PfaStatus.ON_HOLD, version: { increment: 1 } });
  });

  it("delegates PFA numbering to the shared number generator", async () => {
    const numberGenerator = { generate: jest.fn().mockResolvedValue("PFA2026000001") };
    const repository = new PrismaPatientFinancialAccountsRepository(prisma, numberGenerator);

    const result = await repository.generatePfaNumber(hospitalId);

    expect(result).toBe("PFA2026000001");
    expect(numberGenerator.generate).toHaveBeenCalledWith(
      hospitalId,
      NUMBER_SEQUENCE_ENTITIES.PATIENT_FINANCIAL_ACCOUNT,
      "PFA",
      {}
    );
  });

  it("supports transaction clients for persistence calls", async () => {
    const transactionClient = {
      patientFinancialAccount: {
        create: jest.fn().mockResolvedValue(pfaRecord()),
        findFirst: jest.fn().mockResolvedValue(pfaRecord()),
        findMany: jest.fn().mockResolvedValue([pfaRecord()]),
        count: jest.fn().mockResolvedValue(1),
        update: jest.fn().mockResolvedValue(pfaRecord({ version: 2 }))
      },
      patientFinancialLedgerEntry: { count: jest.fn().mockResolvedValue(0) },
      financialTransaction: { count: jest.fn().mockResolvedValue(0) },
      invoice: { count: jest.fn().mockResolvedValue(0) },
      payment: { count: jest.fn().mockResolvedValue(0) },
      writeOff: { count: jest.fn().mockResolvedValue(0) },
      badDebtClassification: { count: jest.fn().mockResolvedValue(0) },
      collectionCase: { count: jest.fn().mockResolvedValue(0) }
    };
    const numberGenerator = { generate: jest.fn().mockResolvedValue("PFA2026000002") };
    const repository = new PrismaPatientFinancialAccountsRepository(
      transactionClient as never,
      numberGenerator
    );

    await repository.create({
      hospital: { connect: { id: hospitalId } },
      patient: { connect: { id: patientId } },
      pfaNumber: "PFA2026000002",
      createdBy: userId
    });
    await repository.findActiveByPatientId(hospitalId, patientId);
    const generated = await repository.generatePfaNumber(hospitalId);
    const findFirstCall = firstCall(transactionClient.patientFinancialAccount.findFirst);

    expect(transactionClient.patientFinancialAccount.create).toHaveBeenCalledTimes(1);
    expect(findFirstCall.where).toEqual({
      hospitalId,
      patientId,
      status: PfaStatus.ACTIVE,
      deletedAt: null
    });
    expect(findFirstCall.include).toHaveProperty("patient");
    expect(generated).toBe("PFA2026000002");
    expect(numberGenerator.generate).toHaveBeenCalledWith(
      hospitalId,
      NUMBER_SEQUENCE_ENTITIES.PATIENT_FINANCIAL_ACCOUNT,
      "PFA",
      { client: transactionClient }
    );
  });
});
