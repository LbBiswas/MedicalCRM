import { mapAppointment } from "../../src/modules/appointments/appointments.mapper";

describe("Sprint 3B appointment PHI minimization", () => {
  it("returns minimum patient fields in appointment DTO", () => {
    const mapped = mapAppointment({
      id: "appointment-id",
      hospitalId: "hospital-id",
      appointmentNumber: "VIS2026000001",
      patientId: "patient-id",
      doctorId: "doctor-id",
      departmentId: null,
      specializationId: null,
      appointmentDate: new Date("2026-07-20T00:00:00.000Z"),
      appointmentTime: new Date("1970-01-01T09:00:00.000Z"),
      durationMinutes: 15,
      status: "scheduled",
      reason: "Routine checkup",
      notes: null,
      cancellationReason: null,
      cancelledBy: null,
      cancelledAt: null,
      createdAt: new Date("2026-07-17T00:00:00.000Z"),
      updatedAt: new Date("2026-07-17T00:00:00.000Z"),
      deletedAt: null,
      patient: {
        id: "patient-id",
        patientId: "PAT20260001",
        firstName: "Rina",
        lastName: "Das"
      },
      doctor: {
        id: "doctor-id",
        doctorCode: "DOC001",
        firstName: "Emily",
        lastName: "Stone"
      },
      department: null,
      specialization: null
    });

    expect(mapped.patientDTO).toEqual({
      id: "patient-id",
      patientId: "PAT20260001",
      firstName: "Rina",
      lastName: "Das",
      fullName: "Rina Das"
    });
    expect(Object.keys(mapped.patientDTO)).not.toContain("phone");
    expect(Object.keys(mapped.patientDTO)).not.toContain("email");
    expect(Object.keys(mapped.patientDTO)).not.toContain("medicalHistory");
    expect(mapped.visitNumber).toBe("VIS2026000001");
    expect(mapped.chiefComplaint).toBe("Routine checkup");
  });
});
