import type { Request, Response } from "express";
import { openApiDocument } from "../../src/docs/openapi";
import { PERMISSIONS } from "../../src/modules/rbac/rbac.constants";
import { PrescriptionResponseMapper } from "../../src/modules/prescriptions/prescriptions.response-mapper";
import { PrescriptionsController } from "../../src/modules/prescriptions/prescriptions.controller";
import type {
  PatientPrescriptionListDto,
  PrescriptionResponseDto
} from "../../src/modules/prescriptions/prescriptions.dto";
import type { PrescriptionService } from "../../src/modules/prescriptions/prescriptions.service";
import {
  cancelPrescriptionApiSchema,
  createPrescriptionApiSchema,
  updatePrescriptionApiSchema
} from "../../src/modules/prescriptions/prescriptions.validators";

interface SuccessPayload {
  readonly data: {
    readonly content?: readonly Record<string, unknown>[];
    readonly items?: readonly Record<string, unknown>[];
  };
}

const hospitalId = "11111111-1111-4111-8111-111111111111";
const patientId = "22222222-2222-4222-8222-222222222222";
const doctorId = "33333333-3333-4333-8333-333333333333";
const prescriptionId = "44444444-4444-4444-8444-444444444444";
const actorUserId = "77777777-7777-4777-8777-777777777777";

const prescription: PrescriptionResponseDto = {
  id: prescriptionId,
  hospitalId,
  prescriptionNumber: "RX-2026-000001",
  patientId,
  doctorId,
  encounterId: "55555555-5555-4555-8555-555555555555",
  medicalRecordId: "66666666-6666-4666-8666-666666666666",
  status: "ACTIVE",
  notes: "Take after food",
  prescribedAt: "2026-07-20T10:00:00.000Z",
  createdBy: actorUserId,
  createdAt: "2026-07-20T10:00:00.000Z",
  updatedAt: "2026-07-20T10:00:00.000Z",
  cancelledAt: null,
  cancelledBy: null,
  cancellationReason: null,
  version: 3,
  deletedAt: null,
  deletedBy: null,
  items: [
    {
      id: "88888888-8888-4888-8888-888888888888",
      prescriptionId,
      lineNumber: 1,
      medicineId: null,
      medicineName: "Paracetamol",
      dosage: "500mg",
      frequency: "Twice daily",
      duration: "3 days",
      quantity: 6,
      instructions: "After meals",
      dispensedQuantity: 2,
      createdAt: "2026-07-20T10:00:00.000Z",
      updatedAt: "2026-07-20T10:00:00.000Z"
    }
  ]
};

function responseMock(): Response {
  const response = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis()
  };
  return response as unknown as Response;
}

function requestMock(input: {
  readonly body?: unknown;
  readonly query?: unknown;
  readonly params?: Record<string, string>;
}): Request {
  return {
    body: input.body ?? {},
    query: input.query ?? {},
    params: input.params ?? {},
    ip: "127.0.0.1",
    get: jest.fn().mockReturnValue("jest"),
    context: {
      requestId: "request-id",
      correlationId: "correlation-id",
      user: {
        id: actorUserId,
        username: "doctor",
        roles: ["DOCTOR"],
        permissions: [PERMISSIONS.PRESCRIPTIONS_READ],
        sessionId: "session-id"
      },
      hospital: {
        id: hospitalId,
        code: "HOSP1"
      }
    }
  } as unknown as Request;
}

function jsonPayload(response: Response): SuccessPayload {
  const json = response.json as unknown as jest.Mock<void, [SuccessPayload]>;
  const payload = json.mock.calls[0]?.[0];
  if (!payload) throw new Error("Expected response payload");
  return payload;
}

describe("Sprint 4C prescription public validators", () => {
  const validCreateInput = {
    patientId,
    doctorId,
    status: "ACTIVE",
    notes: "Take after food",
    prescribedAt: "2026-07-20T10:00:00.000Z",
    items: [
      {
        lineNumber: 1,
        medicineName: "Paracetamol",
        dosage: "500mg",
        quantity: 6
      }
    ]
  };

  it("rejects server-owned create fields and dispensed quantities", () => {
    const result = createPrescriptionApiSchema.safeParse({
      ...validCreateInput,
      hospitalId,
      createdBy: actorUserId,
      version: 1,
      items: [
        {
          ...validCreateInput.items[0],
          dispensedQuantity: 1
        }
      ]
    });

    expect(result.success).toBe(false);
  });

  it("requires expectedVersion for updates while rejecting version", () => {
    expect(
      updatePrescriptionApiSchema.safeParse({
        expectedVersion: 3,
        notes: "Updated instructions"
      }).success
    ).toBe(true);

    expect(
      updatePrescriptionApiSchema.safeParse({
        version: 3,
        notes: "Updated instructions"
      }).success
    ).toBe(false);
  });

  it("rejects client-supplied cancellation actor", () => {
    const result = cancelPrescriptionApiSchema.safeParse({
      expectedVersion: 3,
      cancelledBy: actorUserId,
      cancellationReason: "Entered in error"
    });

    expect(result.success).toBe(false);
  });
});

describe("Sprint 4C prescription response mapper", () => {
  it("exposes optimistic-locking version while stripping tenant, audit and dispense metadata", () => {
    const mapper = new PrescriptionResponseMapper();
    const result = mapper.toDetailResponse(prescription);
    const item = result.items[0];

    expect(result).toMatchObject({
      id: prescription.id,
      prescriptionNumber: prescription.prescriptionNumber,
      patientId: prescription.patientId,
      doctorId: prescription.doctorId,
      status: prescription.status,
      version: prescription.version
    });
    expect(result).not.toHaveProperty("hospitalId");
    expect(result).not.toHaveProperty("createdBy");
    expect(result).not.toHaveProperty("cancelledBy");
    expect(result).not.toHaveProperty("deletedAt");
    expect(result).not.toHaveProperty("deletedBy");
    expect(item).not.toHaveProperty("prescriptionId");
    expect(item).not.toHaveProperty("dispensedQuantity");
    expect(item).not.toHaveProperty("createdAt");
    expect(item).not.toHaveProperty("updatedAt");
  });

  it("maps paginated list responses through the public detail mapper", () => {
    const mapper = new PrescriptionResponseMapper();
    const input: PatientPrescriptionListDto = {
      content: [prescription],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1
    };

    const result = mapper.toListResponse(input);

    expect(result.content).toHaveLength(1);
    expect(result.content[0]).not.toHaveProperty("hospitalId");
    expect(result.content[0]).toHaveProperty("version", prescription.version);
    expect(result).toMatchObject({ page: 0, size: 20, totalElements: 1, totalPages: 1 });
  });
});

describe("Sprint 4C prescription controller", () => {
  it("delegates create to the service using authenticated hospital context", async () => {
    const createPrescription = jest.fn().mockResolvedValue(prescription);
    const service = { createPrescription } as unknown as PrescriptionService;
    const controller = new PrescriptionsController(service);
    const response = responseMock();
    const body = {
      patientId,
      doctorId,
      items: [{ lineNumber: 1, medicineName: "Paracetamol" }]
    };

    await controller.create(requestMock({ body }), response);

    expect(createPrescription).toHaveBeenCalledWith({ actorUserId, hospitalId }, body);
    expect((response.status as unknown as jest.Mock<Response, [number]>).mock.calls).toContainEqual(
      [201]
    );
    expect(jsonPayload(response).data).not.toHaveProperty("hospitalId");
  });

  it("delegates list and maps public list responses", async () => {
    const listResponse: PatientPrescriptionListDto = {
      content: [prescription],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1
    };
    const listPrescriptions = jest.fn().mockResolvedValue(listResponse);
    const service = { listPrescriptions } as unknown as PrescriptionService;
    const controller = new PrescriptionsController(service);
    const response = responseMock();
    const query = { patientId, page: 0, size: 20 };

    await controller.list(requestMock({ query }), response);

    expect(listPrescriptions).toHaveBeenCalledWith({ actorUserId, hospitalId }, query);
    expect(jsonPayload(response).data.content?.[0]).not.toHaveProperty("hospitalId");
  });

  it("delegates detail lookup by id and prescription number", async () => {
    const getPrescription = jest.fn().mockResolvedValue(prescription);
    const getPrescriptionByNumber = jest.fn().mockResolvedValue(prescription);
    const service = { getPrescription, getPrescriptionByNumber } as unknown as PrescriptionService;
    const controller = new PrescriptionsController(service);

    await controller.getById(requestMock({ params: { id: prescriptionId } }), responseMock());
    await controller.getByNumber(
      requestMock({ params: { prescriptionNumber: prescription.prescriptionNumber } }),
      responseMock()
    );

    expect(getPrescription).toHaveBeenCalledWith({ actorUserId, hospitalId }, prescriptionId);
    expect(getPrescriptionByNumber).toHaveBeenCalledWith(
      { actorUserId, hospitalId },
      prescription.prescriptionNumber
    );
  });

  it("delegates patient prescription history with patient id from params", async () => {
    const history: PatientPrescriptionListDto = {
      content: [prescription],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1
    };
    const getPatientPrescriptionHistory = jest.fn().mockResolvedValue(history);
    const service = { getPatientPrescriptionHistory } as unknown as PrescriptionService;
    const controller = new PrescriptionsController(service);

    await controller.patientHistory(
      requestMock({ params: { patientId }, query: { page: 0, size: 20 } }),
      responseMock()
    );

    expect(getPatientPrescriptionHistory).toHaveBeenCalledWith(
      { actorUserId, hospitalId },
      { page: 0, size: 20, patientId }
    );
  });

  it("delegates update and cancel with expectedVersion payloads", async () => {
    const updatePrescription = jest.fn().mockResolvedValue(prescription);
    const cancelPrescription = jest
      .fn()
      .mockResolvedValue({ ...prescription, status: "CANCELLED" });
    const service = { updatePrescription, cancelPrescription } as unknown as PrescriptionService;
    const controller = new PrescriptionsController(service);
    const updateBody = { expectedVersion: 3, notes: "Updated" };
    const cancelBody = { expectedVersion: 4, cancellationReason: "Entered in error" };

    await controller.update(
      requestMock({ params: { id: prescriptionId }, body: updateBody }),
      responseMock()
    );
    await controller.cancel(
      requestMock({ params: { id: prescriptionId }, body: cancelBody }),
      responseMock()
    );

    expect(updatePrescription).toHaveBeenCalledWith(
      { actorUserId, hospitalId },
      prescriptionId,
      updateBody
    );
    expect(cancelPrescription).toHaveBeenCalledWith(
      { actorUserId, hospitalId },
      prescriptionId,
      cancelBody
    );
  });
});

describe("Sprint 4C prescription OpenAPI and RBAC", () => {
  it("documents all approved prescription endpoints", () => {
    expect(openApiDocument.paths).toHaveProperty("/prescriptions");
    expect(openApiDocument.paths).toHaveProperty("/prescriptions/{id}");
    expect(openApiDocument.paths).toHaveProperty("/prescriptions/number/{prescriptionNumber}");
    expect(openApiDocument.paths).toHaveProperty("/patients/{patientId}/prescriptions");
    expect(openApiDocument.paths).toHaveProperty("/prescriptions/{id}/cancel");
  });

  it("documents version in prescription response examples", () => {
    expect(JSON.stringify(openApiDocument.paths["/prescriptions"])).toContain('"version"');
    expect(JSON.stringify(openApiDocument.paths["/prescriptions/{id}"])).toContain('"version"');
    expect(
      JSON.stringify(openApiDocument.paths["/prescriptions/number/{prescriptionNumber}"])
    ).toContain('"version"');
    expect(JSON.stringify(openApiDocument.paths["/patients/{patientId}/prescriptions"])).toContain(
      '"version"'
    );
  });

  it("registers the approved prescription permission constants", () => {
    expect(PERMISSIONS.PRESCRIPTIONS_READ).toBe("prescriptions.read");
    expect(PERMISSIONS.PRESCRIPTIONS_CREATE).toBe("prescriptions.create");
    expect(PERMISSIONS.PRESCRIPTIONS_UPDATE).toBe("prescriptions.update");
    expect(PERMISSIONS.PRESCRIPTIONS_CANCEL).toBe("prescriptions.cancel");
  });
});
