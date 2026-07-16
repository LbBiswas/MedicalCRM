import type { NextFunction, Request, Response } from "express";
import { AuthenticationError } from "../shared/errors/app-error";

export function authMiddleware(request: Request, _response: Response, next: NextFunction): void {
  const authorization = request.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    next(new AuthenticationError());
    return;
  }

  next(
    new AuthenticationError(
      "Authentication skeleton is not connected to a token service in Sprint 0"
    )
  );
}
