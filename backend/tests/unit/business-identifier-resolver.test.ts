import {
  BusinessRuleError,
  NotFoundError,
  ValidationError
} from "../../src/shared/errors/app-error";
import {
  BusinessIdentifierResolver,
  BUSINESS_IDENTIFIER_TYPES
} from "../../src/shared/business-identifier";

const hospitalId = "hospital-1";

function createClient(overrides: Record<string, unknown> = {}) {
  return {
    patient: { findFirst: jest.fn() },
    patientFinancialAccount: { findFirst: jest.fn() },
    radiologyOrder: { findFirst: jest.fn() },
    labOrder: { findFirst: jest.fn() },
    appointment: { findFirst: jest.fn() },
    doctorProfile: { findFirst: jest.fn() },
    department: { findFirst: jest.fn() },
    payment: { findFirst: jest.fn() },
    receipt: { findFirst: jest.fn() },
    refund: { findFirst: jest.fn() },
    invoice: { findFirst: jest.fn() },
    ...overrides
  };
}

describe("BusinessIdentifierResolver", () => {
  it("resolves a patient number to an internal UUID", async () => {
    const client = createClient({
      patient: {
        findFirst: jest.fn().mockResolvedValue({ id: "patient-uuid-1", status: "active" })
      }
    });
    const resolver = new BusinessIdentifierResolver(client as never);

    const result = await resolver.resolvePatientId(hospitalId, "PAT20260010");

    expect(result).toEqual({
      id: "patient-uuid-1",
      identifier: "PAT20260010",
      type: BUSINESS_IDENTIFIER_TYPES.PATIENT,
      resolvedBy: "BUSINESS_IDENTIFIER"
    });
    expect(client.patient.findFirst).toHaveBeenCalledWith({
      where: { patientId: "PAT20260010", hospitalId, deletedAt: null },
      select: { id: true, status: true }
    });
  });

  it("resolves a radiology order number", async () => {
    const client = createClient({
      radiologyOrder: {
        findFirst: jest
          .fn()
          .mockResolvedValue({ id: "radiology-order-uuid", status: "RESULT_APPROVED" })
      }
    });
    const resolver = new BusinessIdentifierResolver(client as never);

    const result = await resolver.resolveRadiologyOrderId(hospitalId, "RAD2026000005");

    expect(result.id).toBe("radiology-order-uuid");
    expect(client.radiologyOrder.findFirst).toHaveBeenCalledWith({
      where: { orderNumber: "RAD2026000005", hospitalId, deletedAt: null },
      select: { id: true, status: true }
    });
  });

  it("resolves a laboratory order number", async () => {
    const client = createClient({
      labOrder: {
        findFirst: jest.fn().mockResolvedValue({ id: "lab-order-uuid", status: "PUBLISHED" })
      }
    });
    const resolver = new BusinessIdentifierResolver(client as never);

    const result = await resolver.resolveLabOrderId(hospitalId, "LAB2026000001");

    expect(result.id).toBe("lab-order-uuid");
    expect(client.labOrder.findFirst).toHaveBeenCalledWith({
      where: { orderNumber: "LAB2026000001", hospitalId, deletedAt: null },
      select: { id: true, status: true }
    });
  });

  it("resolves a patient financial account number", async () => {
    const client = createClient({
      patientFinancialAccount: {
        findFirst: jest.fn().mockResolvedValue({ id: "pfa-uuid", status: "ACTIVE" })
      }
    });
    const resolver = new BusinessIdentifierResolver(client as never);

    const result = await resolver.resolvePfaId(hospitalId, "PFA-000001");

    expect(result.id).toBe("pfa-uuid");
    expect(client.patientFinancialAccount.findFirst).toHaveBeenCalledWith({
      where: { pfaNumber: "PFA-000001", hospitalId, deletedAt: null },
      select: { id: true, status: true }
    });
  });

  it("resolves an appointment number", async () => {
    const client = createClient({
      appointment: {
        findFirst: jest.fn().mockResolvedValue({ id: "appointment-uuid", status: "scheduled" })
      }
    });
    const resolver = new BusinessIdentifierResolver(client as never);

    const result = await resolver.resolveAppointmentId(hospitalId, "APT2026000002");

    expect(result.id).toBe("appointment-uuid");
    expect(client.appointment.findFirst).toHaveBeenCalledWith({
      where: { appointmentNumber: "APT2026000002", hospitalId, deletedAt: null },
      select: { id: true, status: true }
    });
  });

  it("rejects the wrong identifier prefix", async () => {
    const resolver = new BusinessIdentifierResolver(createClient() as never);

    await expect(resolver.resolvePatientId(hospitalId, "RAD2026000005")).rejects.toBeInstanceOf(
      ValidationError
    );
  });

  it("rejects malformed identifiers", async () => {
    const resolver = new BusinessIdentifierResolver(createClient() as never);

    await expect(resolver.resolvePatientId(hospitalId, "../PAT20260010")).rejects.toBeInstanceOf(
      ValidationError
    );
  });

  it("does not resolve records from another hospital", async () => {
    const client = createClient({
      patient: { findFirst: jest.fn().mockResolvedValue(null) }
    });
    const resolver = new BusinessIdentifierResolver(client as never);

    await expect(resolver.resolvePatientId(hospitalId, "PAT20260010")).rejects.toBeInstanceOf(
      NotFoundError
    );
  });

  it("rejects inactive patients", async () => {
    const client = createClient({
      patient: {
        findFirst: jest.fn().mockResolvedValue({ id: "patient-uuid-1", status: "inactive" })
      }
    });
    const resolver = new BusinessIdentifierResolver(client as never);

    await expect(resolver.resolvePatientId(hospitalId, "PAT20260010")).rejects.toBeInstanceOf(
      BusinessRuleError
    );
  });
});
