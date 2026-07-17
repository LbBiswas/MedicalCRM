import type { NextFunction, Request, Response } from "express";
import { requirePermission } from "../../src/middleware";
import { PERMISSIONS, ROLE_CODES } from "../../src/modules/rbac/rbac.constants";
import { AuthorizationError } from "../../src/shared/errors/app-error";

function requestWithAccess(roles: readonly string[], permissions: readonly string[]): Request {
  return {
    context: {
      requestId: "request-id",
      correlationId: "correlation-id",
      user: {
        id: "user-id",
        username: "admin",
        roles,
        permissions
      }
    }
  } as Request;
}

describe("Sprint 1 RBAC middleware", () => {
  it("allows a user with the required permission", () => {
    const next = jest.fn() as jest.MockedFunction<NextFunction>;

    requirePermission(PERMISSIONS.USERS_READ)(
      requestWithAccess([], [PERMISSIONS.USERS_READ]),
      {} as Response,
      next
    );

    expect(next).toHaveBeenCalledWith();
  });

  it("allows super admin role through deny-by-default permission checks", () => {
    const next = jest.fn() as jest.MockedFunction<NextFunction>;

    requirePermission(PERMISSIONS.USERS_DELETE)(
      requestWithAccess([ROLE_CODES.SUPER_ADMIN], []),
      {} as Response,
      next
    );

    expect(next).toHaveBeenCalledWith();
  });

  it("denies users missing the required permission", () => {
    const next = jest.fn() as jest.MockedFunction<NextFunction>;

    requirePermission(PERMISSIONS.USERS_DELETE)(requestWithAccess([], []), {} as Response, next);

    expect(next.mock.calls[0]?.[0]).toBeInstanceOf(AuthorizationError);
  });
});
