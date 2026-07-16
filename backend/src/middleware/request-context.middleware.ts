import type { NextFunction, Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { CORRELATION_ID_HEADER, REQUEST_ID_HEADER } from "../shared/constants/app.constants";

function headerValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export function requestContextMiddleware(
  request: Request,
  response: Response,
  next: NextFunction
): void {
  const requestId = headerValue(request.headers[REQUEST_ID_HEADER]) ?? randomUUID();
  const correlationId = headerValue(request.headers[CORRELATION_ID_HEADER]) ?? requestId;

  request.context = {
    requestId,
    correlationId
  };

  response.setHeader(REQUEST_ID_HEADER, requestId);
  response.setHeader(CORRELATION_ID_HEADER, correlationId);
  next();
}
