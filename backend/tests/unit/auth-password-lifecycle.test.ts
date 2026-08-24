import type { Request } from "express";
import { auditService } from "../../src/modules/audit/audit.service";
import { AuthService } from "../../src/modules/auth/auth.service";
import { passwordService } from "../../src/modules/auth/password.service";
import { AuthenticationError } from "../../src/shared/errors/app-error";

jest.mock("../../src/modules/audit/audit.service", () => ({
  auditService: {
    record: jest.fn()
  }
}));

jest.mock("../../src/modules/auth/password.service", () => ({
  passwordService: {
    hash: jest.fn(),
    verify: jest.fn()
  }
}));

const userId = "11111111-1111-4111-8111-111111111111";
const otherUserId = "22222222-2222-4222-8222-222222222222";

function requestContext(): Request {
  return {
    context: {
      user: {
        id: userId,
        username: "dr.raj",
        permissions: [],
        roles: ["DOCTOR"],
        sessionId: "33333333-3333-4333-8333-333333333333"
      },
      hospital: {
        id: "44444444-4444-4444-8444-444444444444",
        code: "HMS"
      }
    }
  } as unknown as Request;
}

function userRecord() {
  return {
    id: userId,
    username: "dr.raj",
    email: "raj.kumar@example.com",
    phone: "9999999999",
    fullName: "Dr Raj Kumar",
    passwordHash: "existing-hash",
    status: "active",
    lockedUntil: null,
    failedLoginCount: 0,
    memberships: []
  };
}

interface AuthRepositoryMock {
  readonly findUserById: jest.Mock<Promise<ReturnType<typeof userRecord> | null>, [string]>;
  readonly updatePassword: jest.Mock<Promise<void>, [string, string]>;
  readonly revokeAllUserSessions: jest.Mock<Promise<void>, [string]>;
}

function repositoryMock(overrides: Partial<AuthRepositoryMock> = {}): AuthRepositoryMock {
  return {
    findUserById: jest
      .fn<Promise<ReturnType<typeof userRecord> | null>, [string]>()
      .mockResolvedValue(userRecord()),
    updatePassword: jest.fn<Promise<void>, [string, string]>().mockResolvedValue(undefined),
    revokeAllUserSessions: jest.fn<Promise<void>, [string]>().mockResolvedValue(undefined),
    ...overrides
  };
}

describe("AuthService password lifecycle", () => {
  const passwordServiceMock = jest.mocked(passwordService);
  const auditServiceMock = jest.mocked(auditService);

  beforeEach(() => {
    jest.clearAllMocks();
    passwordServiceMock.verify.mockResolvedValue(true);
    passwordServiceMock.hash.mockResolvedValue("new-secure-hash");
    auditServiceMock.record.mockResolvedValue(undefined);
  });

  it("changes the authenticated user's password using current-password verification", async () => {
    const repository = repositoryMock();
    const service = new AuthService(
      repository as unknown as ConstructorParameters<typeof AuthService>[0]
    );

    await service.changePassword(requestContext(), {
      currentPassword: "TemporaryPass1",
      newPassword: "PrivateDoctorPass1"
    });

    expect(repository.findUserById).toHaveBeenCalledWith(userId);
    expect(passwordServiceMock.verify.mock.calls).toContainEqual([
      "TemporaryPass1",
      "existing-hash"
    ]);
    expect(passwordServiceMock.hash.mock.calls).toContainEqual(["PrivateDoctorPass1"]);
    expect(repository.updatePassword.mock.calls).toContainEqual([userId, "new-secure-hash"]);
    expect(repository.updatePassword.mock.calls).not.toContainEqual([
      otherUserId,
      expect.any(String)
    ]);
    expect(repository.revokeAllUserSessions.mock.calls).toContainEqual([userId]);
    expect(auditServiceMock.record.mock.calls).toContainEqual([
      expect.anything(),
      "auth.password.change",
      "user",
      userId
    ]);
  });

  it("rejects incorrect current password without updating hash or revoking sessions", async () => {
    passwordServiceMock.verify.mockResolvedValue(false);
    const repository = repositoryMock();
    const service = new AuthService(
      repository as unknown as ConstructorParameters<typeof AuthService>[0]
    );

    await expect(
      service.changePassword(requestContext(), {
        currentPassword: "WrongTemporaryPass1",
        newPassword: "PrivateDoctorPass1"
      })
    ).rejects.toBeInstanceOf(AuthenticationError);

    expect(repository.updatePassword.mock.calls).toHaveLength(0);
    expect(repository.revokeAllUserSessions.mock.calls).toHaveLength(0);
    expect(auditServiceMock.record.mock.calls).not.toContainEqual([
      expect.anything(),
      "auth.password.change",
      "user",
      userId
    ]);
  });
});
