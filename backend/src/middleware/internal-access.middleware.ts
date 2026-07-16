import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env";
import { NotFoundError } from "../shared/errors/app-error";

export function internalAccessMiddleware(
  request: Request,
  _response: Response,
  next: NextFunction
): void {
  if (env.NODE_ENV !== "production") {
    next();
    return;
  }

  const providedToken = request.header("X-Internal-Access-Token");

  if (providedToken && providedToken === env.INTERNAL_ACCESS_TOKEN) {
    next();
    return;
  }

  next(new NotFoundError());
}
