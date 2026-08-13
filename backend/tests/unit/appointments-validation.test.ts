import { BusinessRuleError } from "../../src/shared/errors/app-error";
import { assertAppointmentStatusTransition } from "../../src/modules/appointments/appointments.policy";
import {
  appointmentCancelSchema,
  appointmentNumberParamsSchema,
  appointmentRegisterSchema,
  appointmentSearchSchema,
  appointmentUpdateSchema
} from "../../src/modules/appointments/appointments.validators";

const hospitalId = "85c91b28-725c-45a9-8245-28150d953fa4";
const patientId = "38df7e86-9d14-45d5-988d-e430be12df7e";
const doctorId = "de45ed8c-4c89-43d9-80f2-31a2cc5d62f4";
const departmentId = "ed7f3d69-91df-4015-9940-9ba6b60fc9e4";

describe("Sprint 3B appointment validation", () => {
  it("accepts valid appointment registration", () => {
    const result = appointmentRegisterSchema.parse({
      hospitalId,
      patientId,
      doctorId,
      departmentId,
      appointmentDate: "2026-07-20",
      appointmentTime: "09:00:00",
      visitType: "OPD",
      chiefComplaint: "Routine checkup",
      reason: "Routine checkup"
    });

    expect(result.appointmentStatusCode).toBe("draft");
    expect(result.visitType).toBe("OPD");
    expect(result.durationMinutes).toBe(15);
  });

  it("rejects invalid appointment time", () => {
    const result = appointmentRegisterSchema.safeParse({
      hospitalId,
      patientId,
      doctorId,
      departmentId,
      appointmentDate: "2026-07-20",
      appointmentTime: "25:00:00",
      reason: "Routine checkup"
    });

    expect(result.success).toBe(false);
  });

  it("rejects appointment times outside 15-minute intervals", () => {
    const result = appointmentRegisterSchema.safeParse({
      hospitalId,
      patientId,
      doctorId,
      departmentId,
      appointmentDate: "2026-07-20",
      appointmentTime: "09:10:00",
      reason: "Routine checkup"
    });

    expect(result.success).toBe(false);
  });

  it("rejects statuses outside the approved lifecycle", () => {
    const result = appointmentRegisterSchema.safeParse({
      hospitalId,
      patientId,
      doctorId,
      departmentId,
      appointmentDate: "2026-07-20",
      appointmentTime: "09:00:00",
      appointmentStatusCode: "pending",
      reason: "Routine checkup"
    });

    expect(result.success).toBe(false);
  });

  it("accepts search pagination and sorting", () => {
    const result = appointmentSearchSchema.parse({
      hospitalId,
      appointmentDate: "2026-07-20",
      page: 0,
      size: 10,
      sort: ["appointmentTime,asc"]
    });

    expect(result.size).toBe(10);
  });

  it("accepts patient-scoped search for patient details appointment history", () => {
    const result = appointmentSearchSchema.parse({
      hospitalId,
      patientId,
      page: 0,
      size: 20
    });

    expect(result.patientId).toBe(patientId);
  });

  it("requires cancellation reason", () => {
    const result = appointmentCancelSchema.safeParse({ cancellationReason: "" });

    expect(result.success).toBe(false);
  });

  it("accepts partial update status", () => {
    const result = appointmentUpdateSchema.parse({ status: "confirmed" });

    expect(result.status).toBe("confirmed");
  });

  it("accepts appointment business number route params", () => {
    const result = appointmentNumberParamsSchema.parse({ appointmentNumber: "VIS2026000001" });

    expect(result.appointmentNumber).toBe("VIS2026000001");
  });

  it("rejects unsafe appointment business number route params", () => {
    const result = appointmentNumberParamsSchema.safeParse({
      appointmentNumber: "../VIS2026000001"
    });

    expect(result.success).toBe(false);
  });
});

describe("Sprint 3B appointment status lifecycle", () => {
  it.each([
    ["draft", "scheduled"],
    ["scheduled", "confirmed"],
    ["confirmed", "checked_in"],
    ["confirmed", "completed"],
    ["scheduled", "cancelled"],
    ["scheduled", "no_show"],
    ["checked_in", "completed"],
    ["checked_in", "cancelled"]
  ] as const)("allows %s to %s", (from, to) => {
    expect(() => {
      assertAppointmentStatusTransition(from, to);
    }).not.toThrow();
  });

  it.each([
    ["completed", "scheduled"],
    ["cancelled", "scheduled"],
    ["no_show", "checked_in"],
    ["draft", "confirmed"],
    ["scheduled", "completed"]
  ] as const)("rejects %s to %s", (from, to) => {
    expect(() => {
      assertAppointmentStatusTransition(from, to);
    }).toThrow(BusinessRuleError);
  });
});
