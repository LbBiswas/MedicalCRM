import type { NextFunction, Request, Response } from "express";
import { logger } from "../config/logger";

export function auditMiddleware(request: Request, _response: Response, next: NextFunction): void {
  logger.info(
    {
      requestId: request.context.requestId,
      correlationId: request.context.correlationId,
      userId: request.context.user?.id,
      hospitalId: request.context.hospital?.id,
      method: request.method,
      path: request.path
    },
    "Audit skeleton captured request context"
  );
  next();
}
