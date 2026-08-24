import type { Request } from "express";
import { DoctorPatientAuthorizationService } from "../../src/modules/doctors/doctor-patient-authorization.service";
import { AuthorizationError, NotFoundError } from "../../src/shared/errors/app-error";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const doctorId = "22222222-2222-4222-8222-222222222222";
const patientId = "33333333-3333-4333-8333-333333333333";
const userId = "44444444-4444-4444-8444-444444444444";

function requestContext(): Request {
  return { context: { user: { id: userId }, hospital: { id: hospitalId } } } as Request;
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

function patient() {
  return { id: patientId, patientId: "PAT20260001" };
}

interface RelationshipRepositoryMock {
  readonly findPatientByNumber: jest.Mock<
    Promise<ReturnType<typeof patient> | null>,
    [{ readonly hospitalId: string; readonly patientNumber: string }]
  >;
  readonly hasCurrentAppointmentRelationship: jest.Mock<
    Promise<{ readonly id: string; readonly appointmentNumber: string; readonly status: string } | null>,
    [{ readonly hospitalId: string; readonly doctorId: string; readonly patientId: string }]
  >;
  readonly hasHistoricalClinicalRelationship: jest.Mock<
    Promise<{ readonly source: "encounter"; readonly id: string; readonly status: string } | null>,
    [{ readonly hospitalId: string; readonly doctorId: string; readonly patientId: string }]
  >;
}

function repositoryMock(overrides: Partial<RelationshipRepositoryMock> = {}) {
  return {
    findPatientByNumber: jest
      .fn<
        Promise<ReturnType<typeof patient> | null>,
        [{ readonly hospitalId: string; readonly patientNumber: string }]
      >()
      .mockResolvedValue(patient()),
    hasCurrentAppointmentRelationship: jest
      .fn<
        Promise<{ readonly id: string; readonly appointmentNumber: string; readonly status: string } | null>,
        [{ readonly hospitalId: string; readonly doctorId: string; readonly patientId: string }]
      >()
      .mockResolvedValue({
        id: "55555555-5555-4555-8555-555555555555",
        appointmentNumber: "VIS20260001",
        status: "confirmed"
      }),
    hasHistoricalClinicalRelationship: jest
      .fn<
        Promise<{ readonly source: "encounter"; readonly id: string; readonly status: string } | null>,
        [{ readonly hospitalId: string; readonly doctorId: string; readonly patientId: string }]
      >()
      .mockResolvedValue(null),
    ...overrides
  };
}

function identityServiceMock() {
  return {
    resolveFromRequest: jest.fn().mockResolvedValue(identity())
  };
}

describe("DoctorPatientAuthorizationService", () => {
  it("allows access when resolved doctor has an approved current appointment relationship", async () => {
    const repository = repositoryMock();
    const service = new DoctorPatientAuthorizationService(
      repository as unknown as ConstructorParameters<typeof DoctorPatientAuthorizationService>[0],
      identityServiceMock()
    );

    const result = await service.authorizePatientByNumber(requestContext(), "PAT20260001");

    expect(repository.findPatientByNumber.mock.calls).toContainEqual([
      { hospitalId, patientNumber: "PAT20260001" }
    ]);
    expect(repository.hasCurrentAppointmentRelationship.mock.calls).toContainEqual([
      { hospitalId, doctorId, patientId }
    ]);
    expect(result).toMatchObject({
      hospitalId,
      doctorId,
      patientId,
      patientNumber: "PAT20260001",
      relationshipSource: "appointment",
      relationshipStatus: "confirmed"
    });
  });

  it("returns not found for missing or cross-hospital patient", async () => {
    const service = new DoctorPatientAuthorizationService(
      repositoryMock({
        findPatientByNumber: jest.fn().mockResolvedValue(null)
      }) as unknown as ConstructorParameters<typeof DoctorPatientAuthorizationService>[0],
      identityServiceMock()
    );

    await expect(
      service.authorizePatientByNumber(requestContext(), "PAT20269999")
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("denies access when no approved relationship can be proven", async () => {
    const service = new DoctorPatientAuthorizationService(
      repositoryMock({
        hasCurrentAppointmentRelationship: jest.fn().mockResolvedValue(null)
      }) as unknown as ConstructorParameters<typeof DoctorPatientAuthorizationService>[0],
      identityServiceMock()
    );

    await expect(
      service.authorizePatientByNumber(requestContext(), "PAT20260001")
    ).rejects.toBeInstanceOf(AuthorizationError);
  });
});
