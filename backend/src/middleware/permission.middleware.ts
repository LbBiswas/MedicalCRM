import type { NextFunction, Request, RequestHandler, Response } from "express";
import { AuthorizationError } from "../shared/errors/app-error";
import { ROLE_CODES } from "../modules/rbac/rbac.constants";

export function requirePermission(permission: string): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction): void => {
    const permissions = request.context.user?.permissions ?? [];
    const roles = request.context.user?.roles ?? [];

    if (!roles.includes(ROLE_CODES.SUPER_ADMIN) && !permissions.includes(permission)) {
      next(new AuthorizationError());
      return;
    }

    next();
  };
}

export function requireRole(role: string): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction): void => {
    const roles = request.context.user?.roles ?? [];

    if (!roles.includes(ROLE_CODES.SUPER_ADMIN) && !roles.includes(role)) {
      next(new AuthorizationError());
      return;
    }

    next();
  };
}
