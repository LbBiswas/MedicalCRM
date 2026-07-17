import type { NextFunction, Request, Response } from "express";
import { AppError } from "../shared/errors/app-error";
import { HTTP_STATUS } from "../shared/constants/app.constants";
import { AuthRepository } from "../modules/auth/auth.repository";
import { collectMembershipAccess } from "../modules/auth/auth.mapper";
import { ROLE_CODES } from "../modules/rbac/rbac.constants";

const authRepository = new AuthRepository();

function hospitalIdentifier(request: Request): string | undefined {
  const body = request.body as {
    hospitalId?: string;
    hospitalCode?: string;
    patientPayload?: { hospitalId?: string; hospitalCode?: string };
  };
  const query = request.query as { hospitalId?: string; hospitalCode?: string };
  const params = request.params as { hospitalId?: string; hospitalCode?: string };
  return (
    request.header("X-Hospital-Id") ??
    body.hospitalId ??
    body.hospitalCode ??
    body.patientPayload?.hospitalId ??
    body.patientPayload?.hospitalCode ??
    query.hospitalId ??
    query.hospitalCode ??
    params.hospitalId ??
    params.hospitalCode
  );
}

export async function tenantMiddleware(
  request: Request,
  _response: Response,
  next: NextFunction
): Promise<void> {
  const hospitalId = hospitalIdentifier(request);

  if (!hospitalId) {
    next(
      new AppError({
        message: "Hospital context is required",
        code: "HOSPITAL_REQUIRED",
        statusCode: HTTP_STATUS.BAD_REQUEST
      })
    );
    return;
  }

  try {
    const userId = request.context.user?.id;
    if (!userId) {
      next(
        new AppError({
          message: "Authentication context is required",
          code: "AUTH_REQUIRED",
          statusCode: HTTP_STATUS.UNAUTHORIZED
        })
      );
      return;
    }
    const user = await authRepository.findUserById(userId);
    const membership = user?.memberships.find(
      (candidate) =>
        candidate.status === "active" &&
        candidate.hospital.status === "active" &&
        !candidate.hospital.deletedAt &&
        (candidate.hospitalId === hospitalId || candidate.hospital.hospitalCode === hospitalId)
    );

    if (!user || !membership) {
      next(
        new AppError({
          message: "Hospital access denied",
          code: "HOSPITAL_ACCESS_DENIED",
          statusCode: HTTP_STATUS.FORBIDDEN
        })
      );
      return;
    }

    const access = collectMembershipAccess(user, hospitalId);
    request.context = {
      ...request.context,
      user: {
        id: user.id,
        username: user.username,
        permissions: access.permissions,
        roles: access.roles,
        sessionId: request.context.user?.sessionId
      },
      hospital: {
        id: membership.hospitalId,
        code: membership.hospital.hospitalCode
      }
    };

    if (access.roles.includes(ROLE_CODES.SUPER_ADMIN) || access.roles.length > 0) {
      next();
      return;
    }

    next(
      new AppError({
        message: "Hospital role is required",
        code: "HOSPITAL_ROLE_REQUIRED",
        statusCode: HTTP_STATUS.FORBIDDEN
      })
    );
  } catch (error) {
    next(error);
  }
}
