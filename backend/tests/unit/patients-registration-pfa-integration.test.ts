import type { Patient, PatientDocument } from "@prisma/client";
import type { Request } from "express";
import type { TransactionClient } from "../../src/database/transaction";
import type { PatientFinancialAccountsService } from "../../src/modules/billing/patient-financial-accounts.service";
import type { PatientFinancialAccountAuditService } from "../../src/modules/billing/patient-financial-accounts.audit";
import { PatientsService } from "../../src/modules/patients/patients.service";
import type { PatientRegisterInput } from "../../src/modules/patients/patients.validators";
import { auditService } from "../../src/modules/audit/audit.service";
import { ConflictError } from "../../src/shared/errors/app-error";

jest.mock("../../src/modules/audit/audit.service", () => ({
  auditService: {
    record: jest.fn()
  }
}));

type PatientWithDocuments = Patient & { readonly documents: readonly PatientDocument[] };

const hospitalId = "11111111-1111-4111-8111-111111111111";
const patientUuid = "22222222-2222-4222-8222-222222222222";
const userId = "33333333-3333-4333-8333-333333333333";
const transactionClient = { tx: true } as unknown as TransactionClient;
const pfaUuid = "55555555-5555-4555-8555-555555555555";

function patientRecord(overrides: Partial<PatientWithDocuments> = {}): PatientWithDocuments {
  return {
    id: patientUuid,
    hospitalId,
    patientId: "PAT2026000001",
    firstName: "Ani",
    lastName: "Patient",
    email: "ani.patient@example.com",
    phone: "9999999999",
    dateOfBirth: new Date("1990-01-01T00:00:00.000Z"),
    genderCode: "FEMALE",
    address: "Main Street",
    emergencyContact: "Contact",
    emergencyPhone: "9999999998",
    bloodTypeCode: "O_POSITIVE",
    allergies: "",
    medicalHistory: "",
    status: "active",
    createdBy: userId,
    updatedBy: userId,
    deletedAt: null,
    createdAt: new Date("2026-07-23T10:00:00.000Z"),
    updatedAt: new Date("2026-07-23T10:00:00.000Z"),
    documents: [
      {
        id: "44444444-4444-4444-8444-444444444444",
        patientId: patientUuid,
        hospitalId,
        documentTypeCode: "PAN",
        documentNumber: "ABCDE1234F",
        isVerified: false,
        verifiedBy: null,
        verifiedAt: null,
        fileId: null,
        createdAt: new Date("2026-07-23T10:00:00.000Z"),
        updatedAt: new Date("2026-07-23T10:00:00.000Z")
      }
    ],
    ...overrides
  };
}

function registerInput(): PatientRegisterInput {
  return {
    patientPayload: {
      hospitalId,
      firstName: "Ani",
      lastName: "Patient",
      email: "ani.patient@example.com",
      phone: "9999999999",
      dateOfBirth: new Date("1990-01-01T00:00:00.000Z"),
      genderCode: "FEMALE",
      address: "Main Street",
      emergencyContact: "Contact",
      emergencyPhone: "9999999998",
      bloodTypeCode: "O_POSITIVE",
      allergies: "",
      medicalHistory: "",
      status: "active"
    },
    patientDocumentPayload: [
      {
        documentTypeCode: "PAN",
        documentNumber: "ABCDE1234F",
        hospitalId,
        isVerified: false
      }
    ]
  };
}

function requestContext(): Request {
  return {
    context: {
      requestId: "req-1",
      correlationId: "corr-1",
      user: {
        id: userId,
        username: "admin",
        permissions: [],
        roles: []
      },
      hospital: {
        id: hospitalId,
        code: "HMS"
      }
    }
  } as unknown as Request;
}

function repositoryMock(overrides: Record<string, jest.Mock> = {}) {
  return {
    search: jest.fn(),
    findById: jest.fn(),
    findDuplicateCandidate: jest.fn().mockResolvedValue(null),
    findDocumentConflict: jest.fn().mockResolvedValue(null),
    findLastPatientId: jest.fn().mockResolvedValue(null),
    createWithDocuments: jest.fn().mockResolvedValue(patientRecord()),
    updateWithDocuments: jest.fn(),
    softDelete: jest.fn(),
    ...overrides
  };
}

function serviceFixture(input?: {
  readonly rootRepository?: ReturnType<typeof repositoryMock>;
  readonly transactionRepository?: ReturnType<typeof repositoryMock>;
  readonly pfaService?: Pick<PatientFinancialAccountsService, "provisionForPatientInTransaction">;
  readonly pfaAuditService?: Pick<
    PatientFinancialAccountAuditService,
    "recordRegistrationSuccess" | "recordRegistrationFailed"
  >;
  readonly transactionRunner?: <TResult>(
    operation: (client: TransactionClient) => Promise<TResult>
  ) => Promise<TResult>;
}) {
  const rootRepository = input?.rootRepository ?? repositoryMock();
  const transactionRepository = input?.transactionRepository ?? repositoryMock();
  const pfaService = input?.pfaService ?? {
    provisionForPatientInTransaction: jest.fn().mockResolvedValue({ id: pfaUuid })
  };
  const pfaAuditService = input?.pfaAuditService ?? {
    recordRegistrationSuccess: jest.fn().mockResolvedValue(undefined),
    recordRegistrationFailed: jest.fn().mockResolvedValue(undefined)
  };
  const transactionRunner =
    input?.transactionRunner ?? ((operation) => operation(transactionClient));
  const patientsRepositoryFactory = jest.fn((client?: TransactionClient) =>
    client ? transactionRepository : rootRepository
  );
  const service = new PatientsService(
    rootRepository as never,
    pfaService as PatientFinancialAccountsService,
    transactionRunner,
    patientsRepositoryFactory as never,
    pfaAuditService as PatientFinancialAccountAuditService
  );

  return {
    service,
    rootRepository,
    transactionRepository,
    pfaService,
    pfaAuditService,
    patientsRepositoryFactory
  };
}

describe("patient registration PFA integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("registers a patient and provisions a new PFA inside the same transaction", async () => {
    const { service, rootRepository, transactionRepository, pfaService, pfaAuditService } =
      serviceFixture();

    const result = await service.register(requestContext(), registerInput());

    expect(result.patientDTO.id).toBe(patientUuid);
    expect(rootRepository.findLastPatientId).toHaveBeenCalledWith(
      hospitalId,
      expect.stringMatching(/^PAT\d{4}$/)
    );
    expect(transactionRepository.createWithDocuments).toHaveBeenCalledTimes(1);
    expect(pfaService.provisionForPatientInTransaction).toHaveBeenCalledWith(
      { actorUserId: userId, hospitalId, requestId: "req-1", correlationId: "corr-1" },
      { patientId: patientUuid },
      transactionClient
    );
    expect(pfaAuditService.recordRegistrationSuccess).toHaveBeenCalledWith({
      patientId: patientUuid,
      pfaId: pfaUuid,
      hospitalId,
      actorUserId: userId,
      requestId: "req-1",
      correlationId: "corr-1"
    });
    expect((auditService.record as jest.Mock).mock.calls).toEqual([
      [expect.any(Object), "patients.create", "patient", patientUuid]
    ]);
  });

  it("allows PFA provisioning service to reuse an existing ACTIVE PFA", async () => {
    const pfaService = {
      provisionForPatientInTransaction: jest.fn().mockResolvedValue({
        id: pfaUuid
      })
    };
    const { service, transactionRepository } = serviceFixture({ pfaService });

    await service.register(requestContext(), registerInput());

    expect(transactionRepository.createWithDocuments).toHaveBeenCalledTimes(1);
    expect(pfaService.provisionForPatientInTransaction).toHaveBeenCalledWith(
      { actorUserId: userId, hospitalId, requestId: "req-1", correlationId: "corr-1" },
      { patientId: patientUuid },
      transactionClient
    );
  });

  it("propagates provisioning failure so registration transaction can roll back", async () => {
    const provisioningFailure = new Error("PFA provisioning failed");
    const pfaService = {
      provisionForPatientInTransaction: jest.fn().mockRejectedValue(provisioningFailure)
    };
    const { service, transactionRepository, pfaAuditService } = serviceFixture({ pfaService });

    await expect(service.register(requestContext(), registerInput())).rejects.toBe(
      provisioningFailure
    );
    expect(transactionRepository.createWithDocuments).toHaveBeenCalledTimes(1);
    expect(pfaAuditService.recordRegistrationFailed).toHaveBeenCalledWith({
      patientId: patientUuid,
      hospitalId,
      actorUserId: userId,
      requestId: "req-1",
      correlationId: "corr-1",
      errorCode: "Error",
      errorMessage: "PFA provisioning failed"
    });
    expect((auditService.record as jest.Mock).mock.calls).toHaveLength(0);
  });

  it("propagates duplicate protection conflicts from PFA provisioning", async () => {
    const pfaService = {
      provisionForPatientInTransaction: jest
        .fn()
        .mockRejectedValue(new ConflictError("Patient financial account already exists"))
    };
    const { service, transactionRepository, pfaAuditService } = serviceFixture({ pfaService });

    await expect(service.register(requestContext(), registerInput())).rejects.toBeInstanceOf(
      ConflictError
    );
    expect(transactionRepository.createWithDocuments).toHaveBeenCalledTimes(1);
    expect(pfaAuditService.recordRegistrationFailed).toHaveBeenCalledWith(
      expect.objectContaining({
        patientId: patientUuid,
        hospitalId,
        actorUserId: userId,
        requestId: "req-1",
        correlationId: "corr-1",
        errorCode: "CONFLICT",
        errorMessage: "Patient financial account already exists"
      })
    );
    expect((auditService.record as jest.Mock).mock.calls).toHaveLength(0);
  });

  it("does not provision a PFA when patient creation fails inside the transaction", async () => {
    const createFailure = new Error("patient create failed");
    const transactionRepository = repositoryMock({
      createWithDocuments: jest.fn().mockRejectedValue(createFailure)
    });
    const { service, pfaService } = serviceFixture({ transactionRepository });

    await expect(service.register(requestContext(), registerInput())).rejects.toBe(createFailure);
    expect(pfaService.provisionForPatientInTransaction).not.toHaveBeenCalled();
    expect((auditService.record as jest.Mock).mock.calls).toHaveLength(0);
  });

  it("preserves existing registration response contract", async () => {
    const { service } = serviceFixture();

    const result = await service.register(requestContext(), registerInput());

    expect(result).toMatchObject({
      patientDTO: {
        id: patientUuid,
        patientId: "PAT2026000001",
        firstName: "Ani",
        gender: "FEMALE"
      },
      patientDocumentDTO: [
        {
          type: "PAN",
          documentNumber: "ABCDE1234F"
        }
      ]
    });
  });
});
