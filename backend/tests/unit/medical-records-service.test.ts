import type { Encounter, MedicalRecord } from "@prisma/client";
import type { TransactionClient } from "../../src/database/transaction";
import { BusinessRuleError, ConflictError } from "../../src/shared/errors/app-error";
import {
  EncounterService,
  MedicalRecordService,
  type ClinicalServiceContext
} from "../../src/modules/medical-records/medical-records.service";
import type {
  EncounterRepository,
  MedicalRecordsRepository
} from "../../src/modules/medical-records/medical-records.repository.interface";
import type { AuditLogInput } from "../../src/modules/audit/audit.repository";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const patientId = "22222222-2222-4222-8222-222222222222";
const doctorId = "33333333-3333-4333-8333-333333333333";
const appointmentId = "44444444-4444-4444-8444-444444444444";
const encounterId = "55555555-5555-4555-8555-555555555555";
const recordId = "66666666-6666-4666-8666-666666666666";
const userId = "77777777-7777-4777-8777-777777777777";

const context: ClinicalServiceContext = {
  requestId: "request-id",
  correlationId: "correlation-id",
  actorUserId: userId,
  hospitalId,
  ipAddress: "127.0.0.1",
  userAgent: "jest"
};

function encounter(overrides: Partial<Encounter> = {}): Encounter {
  return {
    id: encounterId,
    hospitalId,
    encounterNumber: "ENC2026-001",
    patientId,
    doctorId,
    appointmentId,
    encounterType: "opd",
    status: "open",
    chiefComplaint: null,
    startedAt: new Date("2026-01-10T09:00:00.000Z"),
    closedAt: null,
    createdAt: new Date("2026-01-10T09:00:00.000Z"),
    updatedAt: new Date("2026-01-10T09:00:00.000Z"),
    ...overrides
  };
}

function medicalRecord(overrides: Partial<MedicalRecord> = {}): MedicalRecord {
  return {
    id: recordId,
    hospitalId,
    patientId,
    doctorId,
    appointmentId,
    encounterId,
    recordType: "opd",
    diagnosis: "Diagnosis",
    treatment: "Treatment",
    notes: "Notes",
    recordDate: new Date("2026-01-10T00:00:00.000Z"),
    status: "draft",
    version: 1,
    parentRecordId: null,
    lockedAt: null,
    createdBy: userId,
    createdAt: new Date("2026-01-10T09:00:00.000Z"),
    updatedAt: new Date("2026-01-10T09:00:00.000Z"),
    ...overrides
  };
}

function encounterRepositoryMock(
  overrides: Partial<Record<keyof EncounterRepository, jest.Mock>> = {}
): jest.Mocked<EncounterRepository> {
  return {
    search: jest.fn(),
    findById: jest.fn(),
    findByAppointment: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    ...overrides
  };
}

function medicalRecordRepositoryMock(
  overrides: Partial<Record<keyof MedicalRecordsRepository, jest.Mock>> = {}
): jest.Mocked<MedicalRecordsRepository> {
  return {
    search: jest.fn(),
    findById: jest.fn(),
    findPrimaryByEncounter: jest.fn(),
    findAmendments: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    ...overrides
  };
}

function referencesMock() {
  return {
    hospitals: { findById: jest.fn().mockResolvedValue({ id: hospitalId }) },
    patients: { findById: jest.fn().mockResolvedValue({ id: patientId }) },
    doctors: { findById: jest.fn().mockResolvedValue({ id: doctorId, active: true }) },
    appointments: {
      findById: jest.fn().mockResolvedValue({
        id: appointmentId,
        hospitalId,
        patientId,
        doctorId
      })
    }
  };
}

function auditMock() {
  return { create: jest.fn<Promise<void>, [AuditLogInput]>().mockResolvedValue(undefined) };
}

function firstAuditInput(auditRepository: ReturnType<typeof auditMock>): AuditLogInput {
  const input = auditRepository.create.mock.calls[0]?.[0];
  if (!input) throw new Error("Expected audit call");
  return input;
}

function transactionRunnerSpy() {
  const spy = jest.fn();
  const runner = async <TResult>(
    operation: (client: TransactionClient) => Promise<TResult>
  ): Promise<TResult> => {
    spy();
    return operation({} as TransactionClient);
  };
  return { runner, spy };
}

describe("Sprint 4B.1 medical record services", () => {
  it("reuses an existing appointment encounter when registering a medical record", async () => {
    const existingEncounter = encounter();
    const createdRecord = medicalRecord();
    const encounterRepository = encounterRepositoryMock({
      findByAppointment: jest.fn().mockResolvedValue(existingEncounter)
    });
    const medicalRecordRepository = medicalRecordRepositoryMock({
      create: jest.fn().mockResolvedValue(createdRecord)
    });
    const auditRepository = auditMock();
    const transaction = transactionRunnerSpy();

    const service = new MedicalRecordService(
      {
        encounter: () => encounterRepository,
        medicalRecord: () => medicalRecordRepository,
        audit: () => auditRepository
      },
      referencesMock(),
      transaction.runner
    );

    const result = await service.registerMedicalRecord(context, {
      hospitalId,
      patientId,
      doctorId,
      appointmentId,
      recordType: "opd",
      diagnosis: "Diagnosis",
      treatment: "Treatment",
      notes: "Notes",
      recordDate: "2026-01-10"
    });

    expect(result.id).toBe(recordId);
    expect(encounterRepository.create.mock.calls).toHaveLength(0);
    expect(medicalRecordRepository.create.mock.calls[0]?.[0]).toMatchObject({
      encounter: { connect: { id: encounterId } }
    });
    const auditInput = firstAuditInput(auditRepository);
    expect(auditInput.action).toBe("medical_records.create");
    expect(auditInput.metadata).toMatchObject({ encounterCreated: false });
    expect(auditInput.metadata).not.toHaveProperty("diagnosis");
    expect(transaction.spy).toHaveBeenCalledTimes(1);
  });

  it("creates an encounter automatically when an appointment has none", async () => {
    const newEncounter = encounter({ id: "88888888-8888-4888-8888-888888888888" });
    const encounterRepository = encounterRepositoryMock({
      findByAppointment: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue(newEncounter)
    });
    const medicalRecordRepository = medicalRecordRepositoryMock({
      create: jest.fn().mockResolvedValue(medicalRecord({ encounterId: newEncounter.id }))
    });
    const service = new MedicalRecordService(
      {
        encounter: () => encounterRepository,
        medicalRecord: () => medicalRecordRepository,
        audit: () => auditMock()
      },
      referencesMock(),
      async (operation) => operation({} as TransactionClient)
    );

    await service.registerMedicalRecord(context, {
      hospitalId,
      patientId,
      doctorId,
      appointmentId,
      recordType: "emergency",
      diagnosis: "Diagnosis",
      treatment: "Treatment",
      recordDate: "2026-01-10"
    });

    expect(encounterRepository.create.mock.calls[0]?.[0]).toMatchObject({
      encounterType: "emergency",
      status: "open",
      hospital: { connect: { id: hospitalId } },
      patient: { connect: { id: patientId } }
    });
  });

  it("rejects cross-tenant medical record registration", async () => {
    const service = new MedicalRecordService(
      {
        encounter: () => encounterRepositoryMock(),
        medicalRecord: () => medicalRecordRepositoryMock(),
        audit: () => auditMock()
      },
      referencesMock(),
      async (operation) => operation({} as TransactionClient)
    );

    await expect(
      service.registerMedicalRecord(context, {
        hospitalId: "99999999-9999-4999-8999-999999999999",
        patientId,
        doctorId,
        recordType: "opd",
        diagnosis: "Diagnosis",
        treatment: "Treatment",
        recordDate: "2026-01-10"
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("rejects invalid lifecycle transitions", async () => {
    const medicalRecordRepository = medicalRecordRepositoryMock({
      findById: jest.fn().mockResolvedValue(medicalRecord({ status: "draft" }))
    });
    const service = new MedicalRecordService(
      {
        encounter: () => encounterRepositoryMock(),
        medicalRecord: () => medicalRecordRepository,
        audit: () => auditMock()
      },
      referencesMock(),
      async (operation) => operation({} as TransactionClient)
    );

    await expect(
      service.update(context, recordId, { status: "locked", expectedVersion: 1 })
    ).rejects.toBeInstanceOf(BusinessRuleError);
    expect(medicalRecordRepository.update.mock.calls).toHaveLength(0);
  });

  it("locks only completed records and writes audit inside a transaction", async () => {
    const medicalRecordRepository = medicalRecordRepositoryMock({
      findById: jest.fn().mockResolvedValue(medicalRecord({ status: "completed", version: 2 })),
      update: jest.fn().mockResolvedValue(
        medicalRecord({
          status: "locked",
          version: 2,
          lockedAt: new Date("2026-01-10T10:00:00.000Z")
        })
      )
    });
    const auditRepository = auditMock();
    const transaction = transactionRunnerSpy();
    const service = new MedicalRecordService(
      {
        encounter: () => encounterRepositoryMock(),
        medicalRecord: () => medicalRecordRepository,
        audit: () => auditRepository
      },
      referencesMock(),
      transaction.runner
    );

    const result = await service.lock(context, recordId, {
      lockedBy: userId,
      expectedVersion: 2
    });

    expect(result.status).toBe("locked");
    expect(transaction.spy).toHaveBeenCalledTimes(1);
    const auditInput = firstAuditInput(auditRepository);
    expect(auditInput.action).toBe("medical_records.lock");
    expect(auditInput.metadata).toMatchObject({
      previousStatus: "completed",
      nextStatus: "locked"
    });
  });

  it("creates an amendment as a new version without changing the locked parent", async () => {
    const parent = medicalRecord({
      status: "locked",
      version: 3,
      lockedAt: new Date("2026-01-10T10:00:00.000Z")
    });
    const amendment = medicalRecord({
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      status: "draft",
      version: 4,
      parentRecordId: parent.id
    });
    const medicalRecordRepository = medicalRecordRepositoryMock({
      findById: jest.fn().mockResolvedValue(parent),
      create: jest.fn().mockResolvedValue(amendment)
    });
    const auditRepository = auditMock();
    const service = new MedicalRecordService(
      {
        encounter: () => encounterRepositoryMock(),
        medicalRecord: () => medicalRecordRepository,
        audit: () => auditRepository
      },
      referencesMock(),
      async (operation) => operation({} as TransactionClient)
    );

    const result = await service.amend(context, parent.id, {
      recordType: "opd",
      diagnosis: "Updated diagnosis",
      treatment: "Updated treatment",
      recordDate: "2026-01-10",
      createdBy: userId,
      expectedParentVersion: 3
    });

    expect(result.version).toBe(4);
    expect(medicalRecordRepository.update.mock.calls).toHaveLength(0);
    expect(medicalRecordRepository.create.mock.calls[0]?.[0]).toMatchObject({
      parentRecord: { connect: { id: parent.id } },
      version: 4
    });
    const auditInput = firstAuditInput(auditRepository);
    expect(auditInput.action).toBe("medical_records.amend");
    expect(auditInput.metadata).toMatchObject({ parentVersion: 3, amendmentVersion: 4 });
  });

  it("rejects pagination and sort values outside service limits", async () => {
    const service = new MedicalRecordService(
      {
        encounter: () => encounterRepositoryMock(),
        medicalRecord: () => medicalRecordRepositoryMock(),
        audit: () => auditMock()
      },
      referencesMock(),
      async (operation) => operation({} as TransactionClient)
    );

    await expect(
      service.search({ hospitalId, page: -1, size: 20, sort: ["recordDate,desc"] })
    ).rejects.toBeInstanceOf(BusinessRuleError);
    await expect(
      service.search({ hospitalId, page: 0, size: 101, sort: ["recordDate,desc"] })
    ).rejects.toBeInstanceOf(BusinessRuleError);
    await expect(
      service.search({ hospitalId, page: 0, size: 20, sort: ["diagnosis,asc"] })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });
});

describe("Sprint 4B.1 encounter service", () => {
  it("rejects encounters that do not belong to the selected patient", async () => {
    const encounterRepository = encounterRepositoryMock({
      findById: jest
        .fn()
        .mockResolvedValue(encounter({ patientId: "99999999-9999-4999-8999-999999999999" }))
    });
    const service = new EncounterService(encounterRepository);

    await expect(
      service.validateEncounterOwnership(context, encounterId, patientId)
    ).rejects.toBeInstanceOf(ConflictError);
  });
});
