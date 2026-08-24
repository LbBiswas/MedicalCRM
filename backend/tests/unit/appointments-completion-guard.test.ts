import type { Request } from "express";
import { BusinessRuleError } from "../../src/shared/errors/app-error";
import { AppointmentsService } from "../../src/modules/appointments/appointments.service";
import type { AppointmentsRepository } from "../../src/modules/appointments/appointments.repository";

jest.mock("../../src/modules/audit/audit.service", () => ({
  auditService: {
    record: jest.fn()
  }
}));

const hospitalId = "11111111-1111-4111-8111-111111111111";
const appointmentId = "22222222-2222-4222-8222-222222222222";
const patientId = "33333333-3333-4333-8333-333333333333";
const doctorId = "44444444-4444-4444-8444-444444444444";
const userId = "55555555-5555-4555-8555-555555555555";

const request = {
  context: {
    hospital: { id: hospitalId },
    user: { id: userId },
    requestId: "req-appointment-completion",
    correlationId: "corr-appointment-completion"
  },
  ip: "127.0.0.1",
  get: jest.fn().mockReturnValue("jest")
} as unknown as Request;

function appointment(status = "checked_in") {
  const now = new Date("2026-01-15T09:00:00.000Z");
  return {
    id: appointmentId,
    hospitalId,
    patientId,
    doctorId,
    departmentId: null,
    specializationId: null,
    appointmentNumber: "VIS202600001",
    appointmentDate: new Date("2026-01-15T00:00:00.000Z"),
    appointmentTime: new Date("1970-01-01T09:00:00.000Z"),
    durationMinutes: 15,
    status,
    reason: "Clinical review",
    notes: null,
    cancellationReason: null,
    cancelledBy: null,
    cancelledAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    patient: {
      id: patientId,
      patientId: "PAT202600001",
      firstName: "Raj",
      lastName: "K"
    },
    doctor: {
      id: doctorId,
      doctorCode: "DOC202600001",
      firstName: "Animesh",
      lastName: "Doctor"
    },
    department: null,
    specialization: null
  };
}

function repositoryMock(hasUnfinishedClinicalWork: boolean) {
  const hasUnfinishedClinicalWorkMock = jest.fn().mockResolvedValue(hasUnfinishedClinicalWork);
  const updateMock = jest.fn().mockResolvedValue(appointment("completed"));
  const repository = {
    findById: jest.fn().mockResolvedValue(appointment()),
    findPatient: jest.fn().mockResolvedValue({ id: patientId }),
    findDoctor: jest.fn().mockResolvedValue({ id: doctorId, active: true }),
    findDepartment: jest.fn(),
    findSpecialization: jest.fn(),
    findSlotConflict: jest.fn(),
    hasUnfinishedClinicalWork: hasUnfinishedClinicalWorkMock,
    update: updateMock
  } as unknown as AppointmentsRepository;
  return { repository, hasUnfinishedClinicalWorkMock, updateMock };
}

describe("Sprint 9 Phase 5B appointment completion guard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("blocks appointment completion when clinical work is still draft or in progress", async () => {
    const { repository, hasUnfinishedClinicalWorkMock, updateMock } = repositoryMock(true);
    const service = new AppointmentsService(repository, {
      provisionForConfirmedAppointment: jest.fn()
    });

    await expect(
      service.update(request, appointmentId, { status: "completed" })
    ).rejects.toBeInstanceOf(BusinessRuleError);

    expect(hasUnfinishedClinicalWorkMock).toHaveBeenCalledWith({
      hospitalId,
      appointmentId
    });
    expect(updateMock).not.toHaveBeenCalled();
  });

  it("allows appointment completion after clinical work has been finalized", async () => {
    const { repository, updateMock } = repositoryMock(false);
    const service = new AppointmentsService(repository, {
      provisionForConfirmedAppointment: jest.fn()
    });

    const result = await service.update(request, appointmentId, {
      status: "completed"
    });

    expect(result.status).toBe("completed");
    expect(updateMock).toHaveBeenCalledWith(
      appointmentId,
      expect.objectContaining({ status: "completed" })
    );
  });
});
