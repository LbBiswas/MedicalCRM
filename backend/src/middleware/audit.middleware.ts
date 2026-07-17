import type { NextFunction, Request, RequestHandler, Response } from "express";
import { auditService } from "../modules/audit/audit.service";

export function auditMiddleware(action: string, resourceType: string): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction): void => {
    auditService
      .record(request, action, resourceType)
      .then(() => {
        next();
      })
      .catch(next);
  };
}
