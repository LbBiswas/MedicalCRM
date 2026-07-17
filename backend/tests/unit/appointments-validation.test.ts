import { BusinessRuleError } from "../../src/shared/errors/app-error";
import { assertAppointmentStatusTransition } from "../../src/modules/appointments/appointments.policy";
import {
  appointmentCancelSchema,
  appointmentRegisterSchema,
  appointmentSearchSchema,
  appointmentUpdateSchema
} from "../../src/modules/appointments/appointments.validators";

const hospitalId = "85c91b28-725c-45a9-8245-28150d953fa4";
const patientId = "38df7e86-9d14-45d5-988d-e430be12df7e";
const doctorId = "de45ed8c-4c89-43d9-80f2-31a2cc5d62f4";

describe("Sprint 3B appointment validation", () => {
  it("accepts valid appointment registration", () => {
    const result = appointmentRegisterSchema.parse({
      hospitalId,
      patientId,
      doctorId,
      appointmentDate: "2026-07-20",
      appointmentTime: "09:00:00",
      reason: "Routine checkup"
    });

    expect(result.appointmentStatusCode).toBe("scheduled");
    expect(result.durationMinutes).toBe(15);
  });

  it("rejects invalid appointment time", () => {
    const result = appointmentRegisterSchema.safeParse({
      hospitalId,
      patientId,
      doctorId,
      appointmentDate: "2026-07-20",
      appointmentTime: "25:00:00",
      reason: "Routine checkup"
    });

    expect(result.success).toBe(false);
  });

  it("rejects statuses outside the approved lifecycle", () => {
    const result = appointmentRegisterSchema.safeParse({
      hospitalId,
      patientId,
      doctorId,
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

  it("requires cancellation reason", () => {
    const result = appointmentCancelSchema.safeParse({ cancellationReason: "" });

    expect(result.success).toBe(false);
  });

  it("accepts partial update status", () => {
    const result = appointmentUpdateSchema.parse({ status: "checked_in" });

    expect(result.status).toBe("checked_in");
  });
});

describe("Sprint 3B appointment status lifecycle", () => {
  it.each([
    ["scheduled", "checked_in"],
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
    ["scheduled", "completed"]
  ] as const)("rejects %s to %s", (from, to) => {
    expect(() => {
      assertAppointmentStatusTransition(from, to);
    }).toThrow(BusinessRuleError);
  });
});
