import type { NextFunction, Request, RequestHandler, Response } from "express";
import { AuthorizationError } from "../shared/errors/app-error";

export function requirePermission(permission: string): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction): void => {
    const permissions = request.context.user?.permissions ?? [];

    if (!permissions.includes(permission)) {
      next(new AuthorizationError());
      return;
    }

    next();
  };
}
