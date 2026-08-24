import type { Request } from "express";
import { auditService } from "../../src/modules/audit/audit.service";
import { DoctorWorkspaceService } from "../../src/modules/doctors/doctor-workspace.service";
import { NotFoundError } from "../../src/shared/errors/app-error";

jest.mock("../../src/modules/audit/audit.service", () => ({
  auditService: {
    record: jest.fn()
  }
}));

const hospitalId = "11111111-1111-4111-8111-111111111111";
const doctorId = "22222222-2222-4222-8222-222222222222";
const patientId = "33333333-3333-4333-8333-333333333333";
const userId = "44444444-4444-4444-8444-444444444444";

function requestContext(): Request {
  return {
    context: {
      user: { id: userId },
      hospital: { id: hospitalId }
    }
  } as Request;
}

function identity() {
  return {
    userId,
    hospitalId,
    doctor: {
      id: doctorId,
      hospitalId,
      userId,
      doctorCode: "DOC20260001",
      fullName: "Dr Raj"
    }
  };
}

function appointmentRecord(overrides: Record<string, unknown> = {}) {
  return {
    id: "55555555-5555-4555-8555-555555555555",
    hospitalId,
    appointmentNumber: "VIS20260001",
    patientId,
    doctorId,
    departmentId: null,
    specializationId: null,
    appointmentDate: new Date("2026-08-18T00:00:00.000Z"),
    appointmentTime: new Date("1970-01-01T09:00:00.000Z"),
    durationMinutes: 15,
    status: "scheduled",
    reason: "Follow up",
    notes: null,
    cancellationReason: null,
    cancelledBy: null,
    cancelledAt: null,
    createdAt: new Date("2026-08-18T01:00:00.000Z"),
    updatedAt: new Date("2026-08-18T01:00:00.000Z"),
    deletedAt: null,
    patient: {
      id: patientId,
      patientId: "PAT20260001",
      firstName: "Raj",
      lastName: "Kumar"
    },
    doctor: {
      id: doctorId,
      doctorCode: "DOC20260001",
      firstName: "Dr",
      lastName: "Raj"
    },
    department: null,
    specialization: null,
    ...overrides
  };
}

function patientRecord() {
  return {
    id: patientId,
    hospitalId,
    patientId: "PAT20260001",
    firstName: "Raj",
    lastName: "Kumar",
    email: null,
    phone: "9999999999",
    dateOfBirth: new Date("1990-01-01T00:00:00.000Z"),
    genderCode: "M",
    status: "active",
    createdAt: new Date("2026-08-18T01:00:00.000Z"),
    updatedAt: new Date("2026-08-18T01:00:00.000Z")
  };
}

interface WorkspaceRepositoryMock {
  readonly searchAppointments: jest.Mock<Promise<{ content: ReturnType<typeof appointmentRecord>[]; totalElements: number }>, [unknown]>;
  readonly findAppointmentByNumber: jest.Mock<Promise<ReturnType<typeof appointmentRecord> | null>, [unknown]>;
  readonly searchAuthorizedPatients: jest.Mock<Promise<{ content: ReturnType<typeof patientRecord>[]; totalElements: number }>, [unknown]>;
  readonly findPatientByNumber: jest.Mock<Promise<ReturnType<typeof patientRecord> | null>, [unknown]>;
}

function repositoryMock(overrides: Partial<WorkspaceRepositoryMock> = {}): WorkspaceRepositoryMock {
  return {
    searchAppointments: jest
      .fn<Promise<{ content: ReturnType<typeof appointmentRecord>[]; totalElements: number }>, [unknown]>()
      .mockResolvedValue({ content: [appointmentRecord()], totalElements: 1 }),
    findAppointmentByNumber: jest
      .fn<Promise<ReturnType<typeof appointmentRecord> | null>, [unknown]>()
      .mockResolvedValue(appointmentRecord()),
    searchAuthorizedPatients: jest
      .fn<Promise<{ content: ReturnType<typeof patientRecord>[]; totalElements: number }>, [unknown]>()
      .mockResolvedValue({ content: [patientRecord()], totalElements: 1 }),
    findPatientByNumber: jest
      .fn<Promise<ReturnType<typeof patientRecord> | null>, [unknown]>()
      .mockResolvedValue(patientRecord()),
    ...overrides
  };
}

function identityServiceMock() {
  return {
    resolveFromRequest: jest.fn().mockResolvedValue(identity())
  };
}

function patientAuthorizationMock() {
  return {
    authorizePatientByNumber: jest.fn().mockResolvedValue({
      hospitalId,
      doctorId,
      patientId,
      patientNumber: "PAT20260001"
    })
  };
}

describe("DoctorWorkspaceService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(auditService).record.mockResolvedValue(undefined);
  });

  it("searches only appointments for the resolved doctor and active hospital", async () => {
    const repository = repositoryMock();
    const service = new DoctorWorkspaceService(
      repository as unknown as ConstructorParameters<typeof DoctorWorkspaceService>[0],
      identityServiceMock(),
      patientAuthorizationMock()
    );

    const result = await service.searchAppointments(requestContext(), {
      page: 0,
      size: 20,
      sort: ["appointmentDate,asc"],
      status: "scheduled"
    });

    expect(repository.searchAppointments.mock.calls[0]?.[0]).toMatchObject({
      hospitalId,
      doctorId,
      status: "scheduled",
      skip: 0,
      take: 20
    });
    expect(result.content[0]?.appointmentNumber).toBe("VIS20260001");
  });

  it("denies appointment detail when appointment is not owned by resolved doctor", async () => {
    const service = new DoctorWorkspaceService(
      repositoryMock({
        findAppointmentByNumber: jest.fn().mockResolvedValue(null)
      }) as unknown as ConstructorParameters<typeof DoctorWorkspaceService>[0],
      identityServiceMock(),
      patientAuthorizationMock()
    );

    await expect(service.getAppointment(requestContext(), "VIS20269999")).rejects.toBeInstanceOf(
      NotFoundError
    );
  });

  it("lists only relationship-authorized patients for the resolved doctor", async () => {
    const repository = repositoryMock();
    const service = new DoctorWorkspaceService(
      repository as unknown as ConstructorParameters<typeof DoctorWorkspaceService>[0],
      identityServiceMock(),
      patientAuthorizationMock()
    );

    const result = await service.searchPatients(requestContext(), {
      page: 0,
      size: 10,
      sort: ["lastName,asc"],
      search: "Raj"
    });

    expect(repository.searchAuthorizedPatients.mock.calls[0]?.[0]).toMatchObject({
      hospitalId,
      doctorId,
      search: "Raj",
      skip: 0,
      take: 10
    });
    expect(result.content[0]?.patientNumber).toBe("PAT20260001");
  });

  it("authorizes direct patient detail independently before returning patient data", async () => {
    const authorization = patientAuthorizationMock();
    const repository = repositoryMock();
    const service = new DoctorWorkspaceService(
      repository as unknown as ConstructorParameters<typeof DoctorWorkspaceService>[0],
      identityServiceMock(),
      authorization
    );

    const patient = await service.getPatient(requestContext(), "PAT20260001");

    expect(authorization.authorizePatientByNumber.mock.calls).toContainEqual([
      expect.anything(),
      "PAT20260001"
    ]);
    expect(repository.findPatientByNumber.mock.calls).toContainEqual([
      { hospitalId, patientNumber: "PAT20260001" }
    ]);
    expect(patient.patientNumber).toBe("PAT20260001");
  });
});
