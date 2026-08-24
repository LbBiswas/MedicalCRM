import type { Request } from "express";
import { DoctorIdentityService } from "../../src/modules/doctors/doctor-identity.service";
import { AuthorizationError, ConflictError } from "../../src/shared/errors/app-error";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const otherHospitalId = "22222222-2222-4222-8222-222222222222";
const userId = "33333333-3333-4333-8333-333333333333";
const doctorId = "44444444-4444-4444-8444-444444444444";
const departmentId = "55555555-5555-4555-8555-555555555555";

function requestContext(overrides: Partial<Request["context"]> = {}): Request {
  return {
    context: {
      user: {
        id: userId,
        username: "dr.raj",
        permissions: [],
        roles: ["DOCTOR"]
      },
      hospital: {
        id: hospitalId,
        code: "HMS"
      },
      ...overrides
    }
  } as unknown as Request;
}

function doctorRecord(overrides: Record<string, unknown> = {}) {
  return {
    id: doctorId,
    hospitalId,
    userId,
    departmentId,
    doctorCode: "DOC20260001",
    firstName: "Raj",
    lastName: "Kumar",
    email: "raj.kumar@example.com",
    phone: "9999999999",
    experienceYears: 6,
    consultationCharge: { toString: () => "500" },
    active: true,
    department: { id: departmentId, name: "General Medicine", active: true },
    degrees: [],
    specializations: [],
    availability: [],
    leaves: [],
    ...overrides
  };
}

interface DoctorIdentityRepositoryMock {
  readonly findActiveProfilesByUserAndHospital: jest.Mock<
    Promise<ReturnType<typeof doctorRecord>[]>,
    [{ readonly userId: string; readonly hospitalId: string }]
  >;
}

function repositoryMock(
  profiles: ReturnType<typeof doctorRecord>[]
): DoctorIdentityRepositoryMock {
  return {
    findActiveProfilesByUserAndHospital: jest
      .fn<
        Promise<ReturnType<typeof doctorRecord>[]>,
        [{ readonly userId: string; readonly hospitalId: string }]
      >()
      .mockResolvedValue(profiles)
  };
}

describe("DoctorIdentityService", () => {
  it("resolves exactly one active doctor profile for authenticated user and active hospital", async () => {
    const repository = repositoryMock([doctorRecord()]);
    const service = new DoctorIdentityService(
      repository as unknown as ConstructorParameters<typeof DoctorIdentityService>[0]
    );

    const identity = await service.resolveFromRequest(requestContext());

    expect(repository.findActiveProfilesByUserAndHospital).toHaveBeenCalledWith({
      userId,
      hospitalId
    });
    expect(identity).toMatchObject({
      userId,
      hospitalId,
      hospitalCode: "HMS",
      doctor: {
        id: doctorId,
        doctorCode: "DOC20260001",
        fullName: "Raj Kumar"
      }
    });
  });

  it("denies doctor-only access when no active profile exists", async () => {
    const service = new DoctorIdentityService(
      repositoryMock([]) as unknown as ConstructorParameters<typeof DoctorIdentityService>[0]
    );

    await expect(service.resolveFromRequest(requestContext())).rejects.toBeInstanceOf(
      AuthorizationError
    );
  });

  it("fails closed when multiple active profiles would be valid", async () => {
    const service = new DoctorIdentityService(
      repositoryMock([
        doctorRecord(),
        doctorRecord({ id: "66666666-6666-4666-8666-666666666666" })
      ]) as unknown as ConstructorParameters<typeof DoctorIdentityService>[0]
    );

    await expect(service.resolveFromRequest(requestContext())).rejects.toBeInstanceOf(
      ConflictError
    );
  });

  it("uses active hospital context and cannot be overridden by client-supplied doctor identity", async () => {
    const repository = repositoryMock([doctorRecord({ hospitalId: otherHospitalId })]);
    const service = new DoctorIdentityService(
      repository as unknown as ConstructorParameters<typeof DoctorIdentityService>[0]
    );

    await service.resolveFromRequest(
      requestContext({
        hospital: {
          id: otherHospitalId,
          code: "OTHER"
        }
      })
    );

    expect(repository.findActiveProfilesByUserAndHospital).toHaveBeenCalledWith({
      userId,
      hospitalId: otherHospitalId
    });
  });
});
