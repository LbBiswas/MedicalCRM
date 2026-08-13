import type { Request } from "express";
import { NotFoundError } from "../../src/shared/errors/app-error";
import { auditService } from "../../src/modules/audit/audit.service";
import { AppointmentsService } from "../../src/modules/appointments/appointments.service";

jest.mock("../../src/modules/audit/audit.service", () => ({
  auditService: {
    record: jest.fn()
  }
}));

const hospitalId = "11111111-1111-4111-8111-111111111111";
const otherHospitalId = "22222222-2222-4222-8222-222222222222";
const appointmentId = "33333333-3333-4333-8333-333333333333";
const patientId = "44444444-4444-4444-8444-444444444444";
const doctorId = "55555555-5555-4555-8555-555555555555";

const appointmentRecord = {
  id: appointmentId,
  hospitalId,
  patientId,
  doctorId,
  departmentId: null,
  specializationId: null,
  appointmentNumber: "VIS2026000001",
  appointmentDate: new Date("2026-07-20T00:00:00.000Z"),
  appointmentTime: new Date("1970-01-01T09:00:00.000Z"),
  durationMinutes: 15,
  status: "scheduled",
  reason: "Routine consultation",
  notes: null,
  cancellationReason: null,
  cancelledAt: null,
  cancelledBy: null,
  createdAt: new Date("2026-07-20T08:00:00.000Z"),
  updatedAt: new Date("2026-07-20T08:00:00.000Z"),
  deletedAt: null,
  patient: {
    id: patientId,
    patientId: "PAT20260001",
    firstName: "Ani",
    lastName: "Test"
  },
  doctor: {
    id: doctorId,
    doctorCode: "DOC001",
    firstName: "Doc",
    lastName: "One"
  },
  department: null,
  specialization: null
};

function requestForHospital(id: string): Request {
  return {
    context: {
      hospital: { id },
      user: { id: "user-1" },
      requestId: "request-1",
      correlationId: "correlation-1"
    }
  } as unknown as Request;
}

function repositoryMock(result: typeof appointmentRecord | null) {
  return {
    findByAppointmentNumber: jest.fn().mockResolvedValue(result)
  };
}

describe("appointment business identifier lookup", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("resolves an appointment by business number inside the current hospital scope", async () => {
    const repository = repositoryMock(appointmentRecord);
    const service = new AppointmentsService(repository as never);

    const result = await service.getByNumber(requestForHospital(hospitalId), "VIS2026000001");

    expect(result.appointmentNumber).toBe("VIS2026000001");
    expect(repository.findByAppointmentNumber.mock.calls).toContainEqual([
      hospitalId,
      "VIS2026000001"
    ]);
    expect((auditService.record as jest.Mock).mock.calls).toContainEqual([
      expect.anything(),
      "appointments.read_by_number",
      "appointment",
      appointmentId
    ]);
  });

  it("does not resolve another hospital appointment number", async () => {
    const repository = repositoryMock(null);
    const service = new AppointmentsService(repository as never);

    await expect(
      service.getByNumber(requestForHospital(otherHospitalId), "VIS2026000001")
    ).rejects.toBeInstanceOf(NotFoundError);

    expect(repository.findByAppointmentNumber.mock.calls).toContainEqual([
      otherHospitalId,
      "VIS2026000001"
    ]);
    expect((auditService.record as jest.Mock).mock.calls).toHaveLength(0);
  });
});
