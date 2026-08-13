import type { NextFunction, Request, Response } from "express";
import { requirePermission } from "../../src/middleware";
import { PERMISSIONS, ROLE_CODES } from "../../src/modules/rbac/rbac.constants";
import { AuthorizationError } from "../../src/shared/errors/app-error";

function requestWithAccess(input: {
  readonly permissions?: readonly string[];
  readonly roles?: readonly string[];
  readonly hospitalId?: string;
}): Request {
  return {
    context: {
      requestId: "request-id",
      correlationId: "correlation-id",
      user: {
        id: "user-id",
        username: "billing-user",
        permissions: input.permissions ?? [],
        roles: input.roles ?? []
      },
      hospital: input.hospitalId
        ? {
            id: input.hospitalId,
            code: "HMS"
          }
        : undefined
    }
  } as Request;
}

function runPermission(permission: string, request: Request): jest.MockedFunction<NextFunction> {
  const next = jest.fn() as jest.MockedFunction<NextFunction>;
  requirePermission(permission)(request, {} as Response, next);
  return next;
}

describe("PFA RBAC authorization", () => {
  it.each([
    ["search", PERMISSIONS.BILLING_PFA_READ],
    ["get detail", PERMISSIONS.BILLING_PFA_READ],
    ["get by patient", PERMISSIONS.BILLING_PFA_READ],
    ["create", PERMISSIONS.BILLING_PFA_CREATE],
    ["provision", PERMISSIONS.BILLING_PFA_CREATE],
    ["reuse", PERMISSIONS.BILLING_PFA_CREATE],
    ["update status", PERMISSIONS.BILLING_PFA_UPDATE],
    ["soft delete", PERMISSIONS.BILLING_PFA_DELETE]
  ])("allows authorized PFA %s operation", (_operation, permission) => {
    const next = runPermission(
      permission,
      requestWithAccess({ permissions: [permission], hospitalId: "hospital-1" })
    );

    expect(next).toHaveBeenCalledWith();
  });

  it("allows super admin through existing permission middleware", () => {
    const next = runPermission(
      PERMISSIONS.BILLING_PFA_DELETE,
      requestWithAccess({ roles: [ROLE_CODES.SUPER_ADMIN], hospitalId: "hospital-1" })
    );

    expect(next).toHaveBeenCalledWith();
  });

  it("forbids PFA operations when required permission is missing", () => {
    const next = runPermission(
      PERMISSIONS.BILLING_PFA_UPDATE,
      requestWithAccess({ permissions: [PERMISSIONS.BILLING_PFA_READ], hospitalId: "hospital-1" })
    );

    expect(next.mock.calls[0]?.[0]).toBeInstanceOf(AuthorizationError);
  });

  it("forbids unauthenticated authorization attempts", () => {
    const request = {
      context: {
        requestId: "request-id",
        correlationId: "correlation-id"
      }
    } as Request;
    const next = runPermission(PERMISSIONS.BILLING_PFA_READ, request);

    expect(next.mock.calls[0]?.[0]).toBeInstanceOf(AuthorizationError);
  });
});
