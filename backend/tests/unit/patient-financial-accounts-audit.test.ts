import { logger } from "../../src/config/logger";
import {
  PatientFinancialAccountAuditService,
  PFA_AUDIT_EVENTS
} from "../../src/modules/billing/patient-financial-accounts.audit";

jest.mock("../../src/config/logger", () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn()
  }
}));

const hospitalId = "11111111-1111-4111-8111-111111111111";
const patientId = "22222222-2222-4222-8222-222222222222";
const pfaId = "33333333-3333-4333-8333-333333333333";
const actorUserId = "44444444-4444-4444-8444-444444444444";

interface AuditCreateCall {
  readonly action: string;
  readonly resourceType: string;
  readonly resourceId?: string;
  readonly requestId?: string;
  readonly correlationId?: string;
  readonly actorUserId?: string;
  readonly hospitalId?: string;
  readonly metadata?: Record<string, unknown>;
}

function auditRepositoryMock(overrides: { readonly create?: jest.Mock } = {}) {
  return {
    create: overrides.create ?? jest.fn().mockResolvedValue(undefined)
  };
}

function auditCall(repository: ReturnType<typeof auditRepositoryMock>, index = 0): AuditCreateCall {
  const calls = repository.create.mock.calls as readonly (readonly [AuditCreateCall])[];
  const call = calls[index]?.[0];
  if (!call) throw new Error("Expected audit repository call");
  return call;
}

function successInput() {
  return {
    hospitalId,
    patientId,
    pfaId,
    actorUserId,
    requestId: "req-1",
    correlationId: "corr-1"
  };
}

describe("patient financial account audit service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("records PFA_CREATED with structured audit metadata", async () => {
    const repository = auditRepositoryMock();
    const service = new PatientFinancialAccountAuditService(repository as never);

    await service.recordCreated(successInput());

    const call = auditCall(repository);
    expect(call).toMatchObject({
      action: PFA_AUDIT_EVENTS.PFA_CREATED,
      resourceType: "patient_financial_account",
      resourceId: pfaId,
      requestId: "req-1",
      correlationId: "corr-1",
      actorUserId,
      hospitalId
    });
    expect(call.metadata).toMatchObject({
      requestId: "req-1",
      correlationId: "corr-1",
      hospitalId,
      patientId,
      pfaId,
      actorUserId
    });
    expect(logger.info).toHaveBeenCalledWith(
      expect.objectContaining({
        event: PFA_AUDIT_EVENTS.PFA_CREATED,
        patientId,
        pfaId
      }),
      "PFA provisioning audit event recorded"
    );
  });

  it("records PFA_REUSED", async () => {
    const repository = auditRepositoryMock();
    const service = new PatientFinancialAccountAuditService(repository as never);

    await service.recordReused(successInput());

    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        action: PFA_AUDIT_EVENTS.PFA_REUSED,
        resourceId: pfaId
      })
    );
  });

  it("records PFA_PROVISION_FAILED without throwing to callers", async () => {
    const repository = auditRepositoryMock({
      create: jest.fn().mockRejectedValue(new Error("audit unavailable"))
    });
    const service = new PatientFinancialAccountAuditService(repository as never);

    await expect(
      service.recordProvisionFailed({
        hospitalId,
        patientId,
        actorUserId,
        requestId: "req-1",
        correlationId: "corr-1",
        errorCode: "CONFLICT",
        errorMessage: "Patient financial account already exists"
      })
    ).resolves.toBeUndefined();

    const loggerErrorMock = logger.error as jest.Mock;
    const [payload, message] = loggerErrorMock.mock.calls[0] as [Record<string, unknown>, string];
    expect(payload).toMatchObject({
      event: PFA_AUDIT_EVENTS.PFA_PROVISION_FAILED,
      hospitalId,
      patientId,
      actorUserId,
      errorCode: "CONFLICT",
      errorMessage: "Patient financial account already exists"
    });
    expect(payload.err).toBeInstanceOf(Error);
    expect(message).toBe("PFA provisioning audit event failed");
  });

  it("records registration PFA success and failure events", async () => {
    const repository = auditRepositoryMock();
    const service = new PatientFinancialAccountAuditService(repository as never);

    await service.recordRegistrationSuccess(successInput());
    await service.recordRegistrationFailed({
      hospitalId,
      patientId,
      actorUserId,
      requestId: "req-1",
      correlationId: "corr-1",
      errorCode: "Error",
      errorMessage: "PFA provisioning failed"
    });

    expect(auditCall(repository, 0)).toMatchObject({
      action: PFA_AUDIT_EVENTS.REGISTRATION_PFA_SUCCESS,
      resourceId: pfaId
    });
    const failureCall = auditCall(repository, 1);
    expect(failureCall).toMatchObject({
      action: PFA_AUDIT_EVENTS.REGISTRATION_PFA_FAILED,
      resourceId: undefined
    });
    expect(failureCall.metadata).toMatchObject({
      errorCode: "Error",
      errorMessage: "PFA provisioning failed"
    });
  });
});
