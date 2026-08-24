import type { Request } from "express";
import { auditService } from "../../src/modules/audit/audit.service";
import { passwordService } from "../../src/modules/auth/password.service";
import { DoctorsService } from "../../src/modules/doctors/doctors.service";
import type { DoctorProvisionWithAccountInput } from "../../src/modules/doctors/doctors.validators";
import { PERMISSIONS } from "../../src/modules/rbac/rbac.constants";
import { AuthorizationError, BusinessRuleError, ConflictError } from "../../src/shared/errors/app-error";

jest.mock("../../src/modules/audit/audit.service", () => ({
  auditService: {
    record: jest.fn()
  }
}));

jest.mock("../../src/modules/auth/password.service", () => ({
  passwordService: {
    hash: jest.fn()
  }
}));

const hospitalId = "11111111-1111-4111-8111-111111111111";
const userId = "22222222-2222-4222-8222-222222222222";
const doctorId = "33333333-3333-4333-8333-333333333333";
const departmentId = "44444444-4444-4444-8444-444444444444";
const specializationId = "55555555-5555-4555-8555-555555555555";

function requestContext(permissions: readonly string[] = [
  PERMISSIONS.DOCTORS_CREATE,
  PERMISSIONS.USERS_CREATE,
  PERMISSIONS.USERS_MANAGE_ROLES
]): Request {
  return {
    context: {
      requestId: "req-1",
      correlationId: "corr-1",
      user: {
        id: userId,
        username: "admin",
        permissions,
        roles: []
      },
      hospital: {
        id: hospitalId,
        code: "HMS"
      }
    }
  } as unknown as Request;
}

function provisionInput(
  account: DoctorProvisionWithAccountInput["account"] = {
    mode: "create",
    username: "dr.kumar",
    email: "dr.kumar@example.com",
    fullName: "Dr Kumar",
    password: "DoctorPass1",
    employeeId: "DOC-EMP-1"
  }
): DoctorProvisionWithAccountInput {
  return {
    doctor: {
      hospitalId,
      departmentId,
      doctorCode: "DOC20260001",
      firstName: "Dr",
      lastName: "Kumar",
      email: "dr.kumar@example.com",
      phone: "9999999999",
      experienceYears: 8,
      consultationCharge: 500,
      active: true,
      degrees: [
        {
          degreeName: "MBBS",
          institute: "Medical College",
          yearOfPassing: 2016,
          licenseCode: "LIC-1"
        }
      ],
      specializationIds: [specializationId],
      availability: [],
      leaves: []
    },
    account
  };
}

function doctorRecord(overrides: Record<string, unknown> = {}) {
  return {
    id: doctorId,
    hospitalId,
    userId,
    departmentId,
    doctorCode: "DOC20260001",
    firstName: "Dr",
    lastName: "Kumar",
    email: "dr.kumar@example.com",
    phone: "9999999999",
    experienceYears: 8,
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

interface DoctorsRepositoryMock {
  readonly search: jest.Mock;
  readonly findById: jest.Mock;
  readonly create: jest.Mock;
  readonly provisionWithAccount: jest.Mock<Promise<ReturnType<typeof doctorRecord>>, [unknown]>;
  readonly update: jest.Mock;
  readonly softDelete: jest.Mock;
  readonly stats: jest.Mock;
}

function repositoryMock(overrides: Partial<DoctorsRepositoryMock> = {}): DoctorsRepositoryMock {
  return {
    search: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    provisionWithAccount: jest
      .fn<Promise<ReturnType<typeof doctorRecord>>, [unknown]>()
      .mockResolvedValue(doctorRecord()),
    update: jest.fn(),
    softDelete: jest.fn(),
    stats: jest.fn(),
    ...overrides
  };
}

function doctorsServiceFixture(repository: DoctorsRepositoryMock): DoctorsService {
  return new DoctorsService(
    repository as unknown as ConstructorParameters<typeof DoctorsService>[0]
  );
}

describe("DoctorsService account provisioning", () => {
  const passwordServiceMock = jest.mocked(passwordService);
  const auditServiceMock = jest.mocked(auditService);

  beforeEach(() => {
    jest.clearAllMocks();
    passwordServiceMock.hash.mockResolvedValue("hashed-temporary-password");
    auditServiceMock.record.mockResolvedValue(undefined);
  });

  it("provisions a new IAM account and doctor profile without returning password data", async () => {
    const repository = repositoryMock();
    const service = doctorsServiceFixture(repository);

    const result = await service.provisionWithAccount(requestContext(), provisionInput());

    expect(passwordServiceMock.hash.mock.calls).toContainEqual(["DoctorPass1"]);
    const provisioningCommand = repository.provisionWithAccount.mock.calls[0]?.[0] as {
      readonly hospitalId: string;
      readonly account: Record<string, unknown>;
    };
    expect(provisioningCommand.hospitalId).toBe(hospitalId);
    expect(provisioningCommand.account).toMatchObject({
      mode: "create",
      passwordHash: "hashed-temporary-password"
    });
    expect(provisioningCommand.account).not.toHaveProperty("password");
    expect(result).not.toHaveProperty("password");
    expect(result).not.toHaveProperty("passwordHash");
    expect(auditServiceMock.record.mock.calls).toContainEqual([
      expect.anything(),
      "doctors.account.provision",
      "doctor_profile",
      doctorId
    ]);
  });

  it("links an existing active user without hashing a password", async () => {
    const repository = repositoryMock();
    const service = doctorsServiceFixture(repository);

    await service.provisionWithAccount(
      requestContext(),
      provisionInput({
        mode: "link",
        userId,
        employeeId: "DOC-EMP-1"
      })
    );

    expect(passwordServiceMock.hash.mock.calls).toHaveLength(0);
    expect(repository.provisionWithAccount).toHaveBeenCalledWith(
      expect.objectContaining({
        account: {
          mode: "link",
          userId,
          employeeId: "DOC-EMP-1"
        }
      })
    );
  });

  it("rejects provisioning when user or role permissions are missing", async () => {
    const repository = repositoryMock();
    const service = doctorsServiceFixture(repository);

    await expect(
      service.provisionWithAccount(
        requestContext([PERMISSIONS.DOCTORS_CREATE]),
        provisionInput()
      )
    ).rejects.toBeInstanceOf(AuthorizationError);

    expect(repository.provisionWithAccount).not.toHaveBeenCalled();
  });

  it("rejects hospital context mismatch", async () => {
    const repository = repositoryMock();
    const service = doctorsServiceFixture(repository);

    await expect(
      service.provisionWithAccount(
        requestContext(),
        {
          ...provisionInput(),
          doctor: {
            ...provisionInput().doctor,
            hospitalId: "66666666-6666-4666-8666-666666666666"
          }
        }
      )
    ).rejects.toBeInstanceOf(AuthorizationError);
  });

  it("maps duplicate active doctor profile to a conflict", async () => {
    const repository = repositoryMock({
      provisionWithAccount: jest
        .fn()
        .mockRejectedValue(new Error("User already has an active doctor profile"))
    });
    const service = doctorsServiceFixture(repository);

    await expect(
      service.provisionWithAccount(requestContext(), provisionInput())
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("maps missing Doctor role configuration to a business rule error", async () => {
    const repository = repositoryMock({
      provisionWithAccount: jest.fn().mockRejectedValue(new Error("Doctor role is not configured"))
    });
    const service = doctorsServiceFixture(repository);

    await expect(
      service.provisionWithAccount(requestContext(), provisionInput())
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });
});
