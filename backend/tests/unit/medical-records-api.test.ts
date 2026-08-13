import type { Request, Response } from "express";
import { openApiDocument } from "../../src/docs/openapi";
import { PERMISSIONS } from "../../src/modules/rbac/rbac.constants";
import { MedicalRecordController } from "../../src/modules/medical-records/medical-records.controller";
import { MedicalRecordResponseMapper } from "../../src/modules/medical-records/medical-records.response-mapper";
import type {
  MedicalRecordListResponse,
  MedicalRecordResponse
} from "../../src/modules/medical-records/medical-records.dto";
import type { MedicalRecordService } from "../../src/modules/medical-records/medical-records.service";

interface SuccessPayload {
  readonly data: {
    readonly content: readonly Record<string, unknown>[];
  };
}

const record: MedicalRecordResponse = {
  id: "66666666-6666-4666-8666-666666666666",
  hospitalId: "11111111-1111-4111-8111-111111111111",
  patientId: "22222222-2222-4222-8222-222222222222",
  doctorId: "33333333-3333-4333-8333-333333333333",
  appointmentId: null,
  encounterId: "55555555-5555-4555-8555-555555555555",
  recordType: "opd",
  diagnosis: "Sensitive diagnosis",
  treatment: "Sensitive treatment",
  notes: "Sensitive notes",
  recordDate: "2026-07-17",
  status: "completed",
  version: 2,
  parentRecordId: null,
  lockedAt: null,
  createdBy: "77777777-7777-4777-8777-777777777777",
  createdAt: "2026-07-17T10:00:00.000Z",
  updatedAt: "2026-07-17T10:00:00.000Z"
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
        id: "77777777-7777-4777-8777-777777777777",
        username: "doctor",
        roles: ["DOCTOR"],
        permissions: [PERMISSIONS.MEDICAL_RECORDS_READ],
        sessionId: "session-id"
      },
      hospital: {
        id: "11111111-1111-4111-8111-111111111111",
        code: "HOSP1"
      }
    }
  } as unknown as Request;
}

describe("Sprint 4B.2 medical record response mapper", () => {
  it("removes PHI and internal version metadata from list responses", () => {
    const mapper = new MedicalRecordResponseMapper();
    const input: MedicalRecordListResponse = {
      content: [record],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1
    };

    const result = mapper.toListResponse(input);
    const item = result.content[0];

    expect(item).toMatchObject({
      id: record.id,
      patientId: record.patientId,
      doctorId: record.doctorId,
      status: record.status,
      recordDate: record.recordDate
    });
    expect(item).not.toHaveProperty("diagnosis");
    expect(item).not.toHaveProperty("treatment");
    expect(item).not.toHaveProperty("notes");
    expect(item).not.toHaveProperty("version");
    expect(item).not.toHaveProperty("createdBy");
  });

  it("returns full detail DTO for authorized detail responses", () => {
    const mapper = new MedicalRecordResponseMapper();

    expect(mapper.toDetailResponse(record)).toBe(record);
  });
});

describe("Sprint 4B.2 medical record controller", () => {
  it("delegates search to one service call and maps the list response", async () => {
    const listResponse: MedicalRecordListResponse = {
      content: [record],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1
    };
    const search = jest.fn().mockResolvedValue(listResponse);
    const service = {
      search
    } as unknown as MedicalRecordService;
    const controller = new MedicalRecordController(service);
    const response = responseMock();

    await controller.search(
      requestMock({
        query: {
          hospitalId: record.hospitalId,
          page: 0,
          size: 20
        }
      }),
      response
    );

    expect(search).toHaveBeenCalledTimes(1);
    const json = response.json as unknown as jest.Mock<void, [SuccessPayload]>;
    const payload = json.mock.calls[0]?.[0];
    if (!payload) throw new Error("Expected response payload");
    expect(payload.data.content[0]).not.toHaveProperty("diagnosis");
  });

  it("passes authenticated clinical context to service methods", async () => {
    const getDetail = jest.fn().mockResolvedValue(record);
    const service = {
      getDetail
    } as unknown as MedicalRecordService;
    const controller = new MedicalRecordController(service);
    const response = responseMock();

    await controller.getDetail(requestMock({ params: { id: record.id } }), response);

    expect(getDetail).toHaveBeenCalledWith(
      expect.objectContaining({
        actorUserId: record.createdBy,
        hospitalId: record.hospitalId,
        requestId: "request-id"
      }),
      record.id
    );
  });
});

describe("Sprint 4B.2 medical record OpenAPI", () => {
  it("documents all approved medical record endpoints", () => {
    expect(openApiDocument.paths).toHaveProperty("/medical-records");
    expect(openApiDocument.paths).toHaveProperty("/medical-records/register");
    expect(openApiDocument.paths).toHaveProperty("/medical-records/{id}");
    expect(openApiDocument.paths).toHaveProperty("/medical-records/{id}/lock");
    expect(openApiDocument.paths).toHaveProperty("/medical-records/{id}/amendments");
  });

  it("registers the approved RBAC permission constants", () => {
    expect(PERMISSIONS.MEDICAL_RECORDS_READ).toBe("medical_records.read");
    expect(PERMISSIONS.MEDICAL_RECORDS_CREATE).toBe("medical_records.create");
    expect(PERMISSIONS.MEDICAL_RECORDS_UPDATE).toBe("medical_records.update");
    expect(PERMISSIONS.MEDICAL_RECORDS_LOCK).toBe("medical_records.lock");
    expect(PERMISSIONS.MEDICAL_RECORDS_AMEND).toBe("medical_records.amend");
  });
});
