import type { Encounter, MedicalRecord } from "@prisma/client";
import type { Request } from "express";
import { BusinessRuleError, ConflictError } from "../../src/shared/errors/app-error";
import { DoctorConsultationService } from "../../src/modules/doctors/doctor-consultation.service";
import { DoctorPatientAuthorizationService } from "../../src/modules/doctors/doctor-patient-authorization.service";
import type { DoctorWorkspaceRepository } from "../../src/modules/doctors/doctor-workspace.repository";
import type { DoctorIdentityService } from "../../src/modules/doctors/doctor-identity.service";
import type { TransactionClient } from "../../src/database/transaction";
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
const prescriptionId = "88888888-8888-4888-8888-888888888888";

const request = {
  context: {
    requestId: "request-id",
    correlationId: "correlation-id",
    user: { id: userId },
    hospital: { id: hospitalId }
  },
  ip: "127.0.0.1",
  get: jest.fn().mockReturnValue("jest")
} as unknown as Request;

function identityServiceMock(): Pick<DoctorIdentityService, "resolveFromRequest"> {
  return {
    resolveFromRequest: jest.fn().mockResolvedValue({
      userId,
      hospitalId,
      doctor: { id: doctorId }
    })
  };
}

function appointment(status = "checked_in") {
  return {
    id: appointmentId,
    hospitalId,
    appointmentNumber: "APT202600001",
    patientId,
    doctorId,
    status,
    patient: { id: patientId, patientId: "PAT202600001", firstName: "Raj", lastName: "K" },
    doctor: { id: doctorId, doctorCode: "DOC202600001", firstName: "Workflow", lastName: "Doctor" }
  };
}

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
    notes: null,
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

function prescriptionResponse() {
  return {
    id: prescriptionId,
    hospitalId,
    prescriptionNumber: "RX202600001",
    patientId,
    doctorId,
    encounterId,
    medicalRecordId: recordId,
    status: "ACTIVE" as const,
    notes: null,
    prescribedAt: "2026-01-10T09:00:00.000Z",
    createdBy: userId,
    createdAt: "2026-01-10T09:00:00.000Z",
    updatedAt: "2026-01-10T09:00:00.000Z",
    cancelledAt: null,
    cancelledBy: null,
    cancellationReason: null,
    version: 1,
    deletedAt: null,
    deletedBy: null,
    items: [
      {
        id: "99999999-9999-4999-8999-999999999999",
        prescriptionId,
        lineNumber: 1,
        medicineId: null,
        medicineName: "Paracetamol",
        dosage: "500mg",
        frequency: "BID",
        duration: "3 days",
        quantity: 6,
        instructions: "After food",
        dispensedQuantity: 0,
        createdAt: "2026-01-10T09:00:00.000Z",
        updatedAt: "2026-01-10T09:00:00.000Z"
      }
    ]
  };
}

function prescriptionRecord() {
  return {
    id: prescriptionId,
    hospitalId,
    prescriptionNumber: "RX202600001",
    patientId,
    doctorId,
    encounterId,
    medicalRecordId: recordId,
    status: "ACTIVE",
    notes: null,
    prescribedAt: new Date("2026-01-10T09:00:00.000Z"),
    createdBy: userId,
    createdAt: new Date("2026-01-10T09:00:00.000Z"),
    updatedAt: new Date("2026-01-10T09:00:00.000Z"),
    cancelledAt: null,
    cancelledBy: null,
    cancellationReason: null,
    version: 1,
    deletedAt: null,
    deletedBy: null,
    items: [
      {
        id: "99999999-9999-4999-8999-999999999999",
        prescriptionId,
        lineNumber: 1,
        medicineId: null,
        medicineName: "Paracetamol",
        dosage: "500mg",
        frequency: "BID",
        duration: "3 days",
        quantity: 6,
        instructions: "After food",
        dispensedQuantity: 0,
        createdAt: new Date("2026-01-10T09:00:00.000Z"),
        updatedAt: new Date("2026-01-10T09:00:00.000Z")
      }
    ]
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

function auditMock() {
  return { create: jest.fn<Promise<void>, [AuditLogInput]>().mockResolvedValue(undefined) };
}

function transactionRunner() {
  return async <TResult>(operation: (client: TransactionClient) => Promise<TResult>) =>
    operation({} as TransactionClient);
}

describe("Sprint 9 Phase 5A doctor consultation service", () => {
  it("starts a consultation for a checked-in appointment and creates encounter plus draft record", async () => {
    const workspaceRepository = {
      findAppointmentForClinicalStart: jest.fn().mockResolvedValue(appointment())
    } as unknown as DoctorWorkspaceRepository;
    const encounterRepository = encounterRepositoryMock({
      findByAppointment: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue(encounter())
    });
    const medicalRecordRepository = medicalRecordRepositoryMock({
      findPrimaryByEncounter: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue(medicalRecord({ diagnosis: "", treatment: "" }))
    });
    const service = new DoctorConsultationService(
      workspaceRepository,
      identityServiceMock(),
      {
        encounter: () => encounterRepository,
        medicalRecord: () => medicalRecordRepository,
        audit: () => auditMock()
      },
      transactionRunner()
    );

    const result = await service.start(request, "APT202600001", { chiefComplaint: "Fever" });

    expect(result.created).toBe(true);
    expect(encounterRepository.create.mock.calls).toHaveLength(1);
    expect(medicalRecordRepository.create.mock.calls).toHaveLength(1);
    expect(result.medicalRecord.status).toBe("draft");
  });

  it("reuses an existing encounter and primary record on repeated start", async () => {
    const workspaceRepository = {
      findAppointmentForClinicalStart: jest.fn().mockResolvedValue(appointment())
    } as unknown as DoctorWorkspaceRepository;
    const encounterRepository = encounterRepositoryMock({
      findByAppointment: jest.fn().mockResolvedValue(encounter())
    });
    const medicalRecordRepository = medicalRecordRepositoryMock({
      findPrimaryByEncounter: jest.fn().mockResolvedValue(medicalRecord())
    });
    const service = new DoctorConsultationService(
      workspaceRepository,
      identityServiceMock(),
      {
        encounter: () => encounterRepository,
        medicalRecord: () => medicalRecordRepository,
        audit: () => auditMock()
      },
      transactionRunner()
    );

    const result = await service.start(request, "APT202600001", {});

    expect(result.created).toBe(false);
    expect(encounterRepository.create.mock.calls).toHaveLength(0);
    expect(medicalRecordRepository.create.mock.calls).toHaveLength(0);
  });

  it("rejects consultation start before appointment check-in", async () => {
    const workspaceRepository = {
      findAppointmentForClinicalStart: jest.fn().mockResolvedValue(appointment("confirmed"))
    } as unknown as DoctorWorkspaceRepository;
    const service = new DoctorConsultationService(
      workspaceRepository,
      identityServiceMock(),
      {
        encounter: () => encounterRepositoryMock(),
        medicalRecord: () => medicalRecordRepositoryMock(),
        audit: () => auditMock()
      },
      transactionRunner()
    );

    await expect(service.start(request, "APT202600001", {})).rejects.toBeInstanceOf(
      BusinessRuleError
    );
  });

  it("saves editable consultation drafts with expected version", async () => {
    const workspaceRepository = {
      findDoctorMedicalRecordById: jest.fn().mockResolvedValue(medicalRecord({ version: 2 }))
    } as unknown as DoctorWorkspaceRepository;
    const medicalRecordRepository = medicalRecordRepositoryMock({
      update: jest.fn().mockResolvedValue(medicalRecord({ status: "in_progress", version: 3 }))
    });
    const service = new DoctorConsultationService(
      workspaceRepository,
      identityServiceMock(),
      {
        encounter: () => encounterRepositoryMock(),
        medicalRecord: () => medicalRecordRepository,
        audit: () => auditMock()
      },
      transactionRunner()
    );

    const result = await service.save(request, recordId, {
      diagnosis: "Updated",
      treatment: "Rest",
      expectedVersion: 2
    });

    expect(result.version).toBe(3);
    expect(medicalRecordRepository.update.mock.calls[0]).toEqual([
      recordId,
      {
        diagnosis: "Updated",
        treatment: "Rest",
        notes: undefined,
        status: "in_progress",
        version: { increment: 1 }
      }
    ]);
  });

  it("rejects stale consultation updates", async () => {
    const workspaceRepository = {
      findDoctorMedicalRecordById: jest.fn().mockResolvedValue(medicalRecord({ version: 2 }))
    } as unknown as DoctorWorkspaceRepository;
    const service = new DoctorConsultationService(
      workspaceRepository,
      identityServiceMock(),
      {
        encounter: () => encounterRepositoryMock(),
        medicalRecord: () => medicalRecordRepositoryMock(),
        audit: () => auditMock()
      },
      transactionRunner()
    );

    await expect(
      service.save(request, recordId, { diagnosis: "Updated", expectedVersion: 1 })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("finalizes only records with diagnosis and treatment", async () => {
    const workspaceRepository = {
      findDoctorMedicalRecordById: jest.fn().mockResolvedValue(
        medicalRecord({
          diagnosis: "",
          treatment: "Treatment",
          version: 1
        })
      )
    } as unknown as DoctorWorkspaceRepository;
    const service = new DoctorConsultationService(
      workspaceRepository,
      identityServiceMock(),
      {
        encounter: () => encounterRepositoryMock(),
        medicalRecord: () => medicalRecordRepositoryMock(),
        audit: () => auditMock()
      },
      transactionRunner()
    );

    await expect(
      service.finalize(request, recordId, { expectedVersion: 1 })
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it("creates prescriptions inside the authorized consultation context", async () => {
    const workspaceRepository = {
      findDoctorMedicalRecordById: jest.fn().mockResolvedValue(medicalRecord()),
      findAuthorizedClinicalHistory: jest.fn()
    } as unknown as DoctorWorkspaceRepository;
    const createPrescription = jest.fn().mockResolvedValue(prescriptionResponse());
    const prescriptions = {
      createPrescription
    };
    const service = new DoctorConsultationService(
      workspaceRepository,
      identityServiceMock(),
      {
        encounter: () => encounterRepositoryMock(),
        medicalRecord: () => medicalRecordRepositoryMock(),
        audit: () => auditMock()
      },
      transactionRunner(),
      prescriptions
    );

    const result = await service.createPrescription(request, recordId, {
      status: "ACTIVE",
      items: [
        {
          lineNumber: 1,
          medicineName: "Paracetamol",
          dosage: "500mg",
          quantity: 6
        }
      ]
    });

    expect(result.id).toBe(prescriptionId);
    expect(createPrescription).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        patientId,
        doctorId,
        encounterId,
        medicalRecordId: recordId
      })
    );
  });

  it("rejects consultation prescription creation when the record has no encounter", async () => {
    const workspaceRepository = {
      findDoctorMedicalRecordById: jest
        .fn()
        .mockResolvedValue(medicalRecord({ encounterId: null }))
    } as unknown as DoctorWorkspaceRepository;
    const service = new DoctorConsultationService(
      workspaceRepository,
      identityServiceMock(),
      {
        encounter: () => encounterRepositoryMock(),
        medicalRecord: () => medicalRecordRepositoryMock(),
        audit: () => auditMock()
      },
      transactionRunner(),
      { createPrescription: jest.fn() }
    );

    await expect(
      service.createPrescription(request, recordId, {
        status: "ACTIVE",
        items: [{ lineNumber: 1, medicineName: "Paracetamol" }]
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("loads bounded medical record and prescription history for an authorized patient", async () => {
    const findAuthorizedClinicalHistory = jest.fn().mockResolvedValue({
      medicalRecords: [medicalRecord({ status: "completed" })],
      medicalRecordCount: 1,
      prescriptions: [prescriptionRecord()],
      prescriptionCount: 1,
      labHistory: [],
      labHistoryCount: 0,
      radiologyHistory: [],
      radiologyHistoryCount: 0
    });
    const workspaceRepository = {
      findAuthorizedClinicalHistory
    } as unknown as DoctorWorkspaceRepository;
    const patientAuthorization = {
      authorizePatientByNumber: jest.fn().mockResolvedValue({
        userId,
        hospitalId,
        doctorId,
        patientId,
        patientNumber: "PAT202600001",
        relationshipSource: "medical_record",
        relationshipStatus: "completed"
      })
    };
    const service = new DoctorConsultationService(
      workspaceRepository,
      identityServiceMock(),
      {
        encounter: () => encounterRepositoryMock(),
        medicalRecord: () => medicalRecordRepositoryMock(),
        audit: () => auditMock()
      },
      transactionRunner(),
      { createPrescription: jest.fn() },
      patientAuthorization
    );

    const result = await service.clinicalHistory(request, "PAT202600001", { page: 0, size: 20 });

    expect(result.medicalRecords.totalElements).toBe(1);
    expect(result.prescriptions.totalElements).toBe(1);
    expect(result.laboratory.totalElements).toBe(0);
    expect(result.radiology.totalElements).toBe(0);
    expect(findAuthorizedClinicalHistory).toHaveBeenCalledWith({
      hospitalId,
      doctorId,
      patientId,
      skip: 0,
      take: 20
    });
  });
});

describe("Sprint 9 Phase 5A historical doctor-patient authorization", () => {
  it("allows historical access through a clinical relationship when no active appointment exists", async () => {
    const repository = {
      findPatientByNumber: jest.fn().mockResolvedValue({
        id: patientId,
        patientId: "PAT202600001"
      }),
      hasCurrentAppointmentRelationship: jest.fn().mockResolvedValue(null),
      hasHistoricalClinicalRelationship: jest.fn().mockResolvedValue({
        source: "medical_record",
        id: recordId,
        status: "completed"
      })
    };
    const service = new DoctorPatientAuthorizationService(
      repository as unknown as DoctorWorkspaceRepository,
      identityServiceMock()
    );

    const result = await service.authorizePatientByNumber(request, "PAT202600001");

    expect(result.relationshipSource).toBe("medical_record");
    expect(result.relationshipStatus).toBe("completed");
  });
});
