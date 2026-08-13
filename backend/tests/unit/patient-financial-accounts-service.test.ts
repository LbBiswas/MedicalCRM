import type { PatientFinancialAccount } from "@prisma/client";
import { PfaStatus } from "@prisma/client";
import { BusinessRuleError, ConflictError, NotFoundError } from "../../src/shared/errors/app-error";
import type { TransactionClient } from "../../src/database/transaction";
import { PatientFinancialAccountsService } from "../../src/modules/billing/patient-financial-accounts.service";
import type { PatientFinancialAccountAuditService } from "../../src/modules/billing/patient-financial-accounts.audit";
import type { PatientFinancialAccountsRepository } from "../../src/modules/billing/patient-financial-accounts.repository.interface";
import type { PatientFinancialAccountServiceContext } from "../../src/modules/billing/patient-financial-accounts.types";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const pfaId = "22222222-2222-4222-8222-222222222222";
const patientId = "33333333-3333-4333-8333-333333333333";
const userId = "44444444-4444-4444-8444-444444444444";

const context: PatientFinancialAccountServiceContext = {
  actorUserId: userId,
  hospitalId,
  requestId: "req-1",
  correlationId: "corr-1"
};

type TestTransactionRunner = <TResult>(
  operation: (client: never) => Promise<TResult>
) => Promise<TResult>;

function pfaRecord(overrides: Partial<PatientFinancialAccount> = {}) {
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
    payments: [],
    ...overrides
  };
}

function repositoryMock(
  overrides: Partial<Record<keyof PatientFinancialAccountsRepository, jest.Mock>> = {}
) {
  return {
    create: jest.fn().mockResolvedValue(pfaRecord()),
    findById: jest.fn().mockResolvedValue(pfaRecord()),
    findByPatientId: jest.fn().mockResolvedValue(null),
    findActiveByPatientId: jest.fn().mockResolvedValue(null),
    findDuplicateActiveByPatientId: jest.fn().mockResolvedValue(null),
    findReusableActiveByPatientId: jest.fn().mockResolvedValue(null),
    findByHospitalId: jest.fn().mockResolvedValue([pfaRecord()]),
    search: jest.fn().mockResolvedValue({ content: [pfaRecord()], totalElements: 1 }),
    updateStatus: jest.fn().mockResolvedValue(pfaRecord({ status: PfaStatus.ON_HOLD, version: 2 })),
    softDelete: jest
      .fn()
      .mockResolvedValue(
        pfaRecord({ status: PfaStatus.CLOSED, deletedAt: new Date("2026-07-23T11:00:00.000Z") })
      ),
    countFinancialActivity: jest.fn().mockResolvedValue(0),
    generatePfaNumber: jest.fn().mockResolvedValue("PFA2026000001"),
    ...overrides
  } satisfies Record<keyof PatientFinancialAccountsRepository, jest.Mock>;
}

function serviceFixture(
  repository = repositoryMock(),
  transactionRunner: <TResult>(
    operation: (client: never) => Promise<TResult>
  ) => Promise<TResult> = (operation) => operation(undefined as never)
) {
  const patients = { findById: jest.fn().mockResolvedValue({ id: patientId }) };
  const audit = auditMock();
  const service = new PatientFinancialAccountsService(
    () => repository,
    { patients },
    transactionRunner,
    audit as never
  );
  return { service, repository, patients, audit };
}

function transactionalServiceFixture(
  transactionRepository = repositoryMock(),
  transactionRunner: TestTransactionRunner = (operation) => operation({} as never)
) {
  const rootRepository = repositoryMock();
  const repositoryFactory = jest.fn((client?: TransactionClient) =>
    client ? transactionRepository : rootRepository
  );
  const patients = { findById: jest.fn().mockResolvedValue({ id: patientId }) };
  const audit = auditMock();
  const service = new PatientFinancialAccountsService(
    repositoryFactory,
    { patients },
    transactionRunner,
    audit as never
  );

  return { service, rootRepository, transactionRepository, repositoryFactory, patients, audit };
}

function auditMock(
  overrides: Partial<Record<keyof PatientFinancialAccountAuditService, jest.Mock>> = {}
) {
  return {
    recordCreated: jest.fn().mockResolvedValue(undefined),
    recordReused: jest.fn().mockResolvedValue(undefined),
    recordProvisionFailed: jest.fn().mockResolvedValue(undefined),
    recordRegistrationSuccess: jest.fn().mockResolvedValue(undefined),
    recordRegistrationFailed: jest.fn().mockResolvedValue(undefined),
    ...overrides
  };
}

describe("patient financial accounts service", () => {
  it("runs provisioning persistence inside a transaction", async () => {
    const transactionClient = { transaction: true };
    const transactionRunnerMock = jest.fn();
    const transactionRepository = repositoryMock();
    const transactionRunner: TestTransactionRunner = async (operation) => {
      transactionRunnerMock(operation);
      return operation(transactionClient as never);
    };
    const { service, rootRepository, repositoryFactory } = transactionalServiceFixture(
      transactionRepository,
      transactionRunner
    );

    await service.provisionForPatient(context, { patientId });

    expect(transactionRunnerMock).toHaveBeenCalledTimes(1);
    expect(repositoryFactory).toHaveBeenCalledWith(transactionClient);
    expect(transactionRepository.create).toHaveBeenCalledTimes(1);
    expect(rootRepository.create).not.toHaveBeenCalled();
  });

  it("does not re-query patient outside the active transaction for transaction provisioning", async () => {
    const transactionRepository = repositoryMock();
    const patients = {
      findById: jest.fn().mockRejectedValue(new NotFoundError("Patient not found"))
    };
    const audit = auditMock();
    const service = new PatientFinancialAccountsService(
      () => transactionRepository,
      { patients },
      async (operation) => operation({} as never),
      audit as never
    );

    const result = await service.provisionForPatientInTransaction(
      context,
      { patientId },
      {} as never
    );

    expect(result.pfaNumber).toBe("PFA2026000001");
    expect(patients.findById).not.toHaveBeenCalled();
    expect(transactionRepository.create).toHaveBeenCalledTimes(1);
  });

  it("provisions a new PFA when no reusable ACTIVE account exists", async () => {
    const repository = repositoryMock();
    const { service, audit } = serviceFixture(repository);

    const result = await service.provisionForPatient(context, { patientId });

    expect(result.pfaNumber).toBe("PFA2026000001");
    expect(repository.findReusableActiveByPatientId).toHaveBeenCalledWith(hospitalId, patientId);
    expect(repository.findDuplicateActiveByPatientId).toHaveBeenCalledWith(hospitalId, patientId);
    expect(repository.generatePfaNumber).toHaveBeenCalledWith(hospitalId);
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        pfaNumber: "PFA2026000001",
        status: PfaStatus.ACTIVE,
        createdBy: userId,
        updatedBy: userId
      })
    );
    expect(audit.recordCreated).toHaveBeenCalledWith({
      patientId,
      pfaId,
      hospitalId,
      actorUserId: userId,
      requestId: "req-1",
      correlationId: "corr-1"
    });
  });

  it("reuses an existing ACTIVE PFA without creating a duplicate", async () => {
    const reusable = pfaRecord({ pfaNumber: "PFA2026000099" });
    const repository = repositoryMock({
      findReusableActiveByPatientId: jest.fn().mockResolvedValue(reusable)
    });
    const { service, audit } = serviceFixture(repository);

    const result = await service.provisionForPatient(context, { patientId });

    expect(result.pfaNumber).toBe("PFA2026000099");
    expect(repository.findReusableActiveByPatientId).toHaveBeenCalledWith(hospitalId, patientId);
    expect(repository.findDuplicateActiveByPatientId).not.toHaveBeenCalled();
    expect(repository.generatePfaNumber).not.toHaveBeenCalled();
    expect(repository.create).not.toHaveBeenCalled();
    expect(audit.recordReused).toHaveBeenCalledWith({
      patientId,
      pfaId,
      hospitalId,
      actorUserId: userId,
      requestId: "req-1",
      correlationId: "corr-1"
    });
  });

  it("prevents creation when duplicate protection finds an ACTIVE PFA", async () => {
    const repository = repositoryMock({
      findDuplicateActiveByPatientId: jest.fn().mockResolvedValue(pfaRecord())
    });
    const { service, audit } = serviceFixture(repository);

    await expect(service.provisionForPatient(context, { patientId })).rejects.toBeInstanceOf(
      ConflictError
    );
    expect(repository.create).not.toHaveBeenCalled();
    expect(audit.recordProvisionFailed).toHaveBeenCalledWith(
      expect.objectContaining({
        patientId,
        hospitalId,
        actorUserId: userId,
        requestId: "req-1",
        correlationId: "corr-1",
        errorCode: "CONFLICT",
        errorMessage: "Patient financial account already exists"
      })
    );
  });

  it("rolls back provisioning when create fails", async () => {
    const createFailure = new Error("create failed");
    const transactionRepository = repositoryMock({
      create: jest.fn().mockRejectedValue(createFailure)
    });
    const transactionRunner: TestTransactionRunner = async (operation) => operation({} as never);
    const { service } = transactionalServiceFixture(transactionRepository, transactionRunner);

    await expect(service.provisionForPatient(context, { patientId })).rejects.toBe(createFailure);
    expect(transactionRepository.create).toHaveBeenCalledTimes(1);
  });

  it("rolls back provisioning when duplicate validation fails inside the transaction", async () => {
    const transactionRepository = repositoryMock({
      findDuplicateActiveByPatientId: jest.fn().mockResolvedValue(pfaRecord())
    });
    const transactionRunner: TestTransactionRunner = async (operation) => operation({} as never);
    const { service } = transactionalServiceFixture(transactionRepository, transactionRunner);

    await expect(service.provisionForPatient(context, { patientId })).rejects.toBeInstanceOf(
      ConflictError
    );
    expect(transactionRepository.create).not.toHaveBeenCalled();
  });

  it("rolls back provisioning on unexpected repository failure inside the transaction", async () => {
    const repositoryFailure = new Error("number generator failed");
    const transactionRepository = repositoryMock({
      generatePfaNumber: jest.fn().mockRejectedValue(repositoryFailure)
    });
    const transactionRunner: TestTransactionRunner = async (operation) => operation({} as never);
    const { service } = transactionalServiceFixture(transactionRepository, transactionRunner);

    await expect(service.provisionForPatient(context, { patientId })).rejects.toBe(
      repositoryFailure
    );
    expect(transactionRepository.create).not.toHaveBeenCalled();
  });

  it("rejects provisioning without required context", async () => {
    const { service, repository } = serviceFixture();

    await expect(
      service.provisionForPatient({ actorUserId: userId, hospitalId: "" }, { patientId })
    ).rejects.toBeInstanceOf(BusinessRuleError);
    expect(repository.findReusableActiveByPatientId).not.toHaveBeenCalled();
  });

  it("rejects provisioning without authenticated actor context", async () => {
    const { service, repository } = serviceFixture();

    await expect(
      service.provisionForPatient({ actorUserId: "", hospitalId }, { patientId })
    ).rejects.toBeInstanceOf(BusinessRuleError);
    expect(repository.findReusableActiveByPatientId).not.toHaveBeenCalled();
  });

  it("propagates repository failures during provisioning", async () => {
    const repositoryFailure = new Error("repository unavailable");
    const repository = repositoryMock({
      findReusableActiveByPatientId: jest.fn().mockRejectedValue(repositoryFailure)
    });
    const { service } = serviceFixture(repository);

    await expect(service.provisionForPatient(context, { patientId })).rejects.toBe(
      repositoryFailure
    );
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("creates a PFA with generated number inside the transaction", async () => {
    const repository = repositoryMock();
    const transactionRunnerMock = jest.fn();
    const transactionRunner: TestTransactionRunner = async (operation) => {
      transactionRunnerMock(operation);
      return operation(undefined as never);
    };
    const { service } = serviceFixture(repository, transactionRunner);

    const result = await service.create(context, { patientId });

    expect(result.pfaNumber).toBe("PFA2026000001");
    expect(transactionRunnerMock).toHaveBeenCalledTimes(1);
    expect(repository.generatePfaNumber).toHaveBeenCalledWith(hospitalId);
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        pfaNumber: "PFA2026000001",
        status: PfaStatus.ACTIVE,
        createdBy: userId,
        updatedBy: userId
      })
    );
  });

  it("returns enriched patient and financial context from existing authoritative records", async () => {
    const repository = repositoryMock({
      findById: jest.fn().mockResolvedValue(
        pfaRecord({
          outstandingAmount: "1250" as unknown as PatientFinancialAccount["outstandingAmount"],
          advanceBalance: "100" as unknown as PatientFinancialAccount["advanceBalance"],
          payments: [
            {
              paymentNumber: "PAY2026000002",
              status: "COMPLETED",
              amount: "250",
              availableAllocationAmount: "0",
              settlementStatus: "ALLOCATED",
              paymentDate: new Date("2026-08-02T10:00:00.000Z"),
              allocations: [{ amount: "250", status: "APPLIED" }],
              refunds: [{ amount: "200", status: "PROCESSED" }]
            },
            {
              paymentNumber: "PAY2026000001",
              status: "COMPLETED",
              amount: "750",
              availableAllocationAmount: "0",
              settlementStatus: "ALLOCATED",
              paymentDate: new Date("2026-08-01T10:00:00.000Z"),
              allocations: [{ amount: "750", status: "APPLIED" }],
              refunds: []
            }
          ]
        } as Partial<ReturnType<typeof pfaRecord>>)
      )
    });
    const { service } = serviceFixture(repository);

    const result = await service.get(context, pfaId);

    expect(result.patient).toMatchObject({
      patientId: "PAT2026000001",
      genderCode: "FEMALE",
      status: "active"
    });
    expect(result.financialContext).toMatchObject({
      outstandingAmount: 1250,
      advanceBalance: 100,
      paidAmount: 1000,
      refundAmount: 200,
      allocationAmount: 1000,
      settlementStatus: "ALLOCATED",
      lastPaymentReference: "PAY2026000002",
      financialHold: false,
      collectionStatus: PfaStatus.ACTIVE
    });
    expect(result.visitContext.doctorBusinessId).toBeNull();
    expect(result.insuranceContext.insuranceProvider).toBeNull();
    expect(result.corporateContext.corporateName).toBeNull();
    expect(JSON.stringify(result)).not.toContain(hospitalId);
  });

  it("rejects creation for missing patient", async () => {
    const { service } = serviceFixture();
    const missingPatientService = new PatientFinancialAccountsService(
      () => repositoryMock(),
      { patients: { findById: jest.fn().mockResolvedValue(null) } },
      async (operation) => operation(undefined as never)
    );

    await expect(missingPatientService.create(context, { patientId })).rejects.toBeInstanceOf(
      NotFoundError
    );
    await expect(service.get(context, pfaId)).resolves.toMatchObject({ id: pfaId });
  });

  it("prevents duplicate PFA creation for a patient", async () => {
    const { service } = serviceFixture(
      repositoryMock({ findByPatientId: jest.fn().mockResolvedValue(pfaRecord()) })
    );

    await expect(service.create(context, { patientId })).rejects.toBeInstanceOf(ConflictError);
  });

  it("updates status with expected version", async () => {
    const repository = repositoryMock();
    const { service } = serviceFixture(repository);

    await service.updateStatus(context, pfaId, { status: PfaStatus.ON_HOLD, expectedVersion: 1 });

    expect(repository.updateStatus).toHaveBeenCalledWith(
      hospitalId,
      pfaId,
      1,
      expect.objectContaining({ status: PfaStatus.ON_HOLD, updatedBy: userId })
    );
  });

  it("blocks invalid status transitions from CLOSED", async () => {
    const { service } = serviceFixture(
      repositoryMock({
        findById: jest.fn().mockResolvedValue(pfaRecord({ status: PfaStatus.CLOSED }))
      })
    );

    await expect(
      service.updateStatus(context, pfaId, { status: PfaStatus.ACTIVE, expectedVersion: 1 })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("blocks soft delete when financial activity exists", async () => {
    const { service } = serviceFixture(
      repositoryMock({ countFinancialActivity: jest.fn().mockResolvedValue(1) })
    );

    await expect(service.softDelete(context, pfaId, 1)).rejects.toBeInstanceOf(ConflictError);
  });
});
