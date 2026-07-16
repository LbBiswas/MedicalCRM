import type { Response } from "express";
import type { ApiErrorDetail, ApiErrorResponse, ApiSuccessResponse } from "../types/api-response";

export function sendSuccess(
  response: Response,
  statusCode: number,
  message: string,
  data: unknown,
  meta?: Record<string, unknown>
): void {
  const payload: ApiSuccessResponse = {
    success: true,
    message,
    data,
    ...(meta ? { meta } : {})
  };

  response.status(statusCode).json(payload);
}

export function sendError(
  response: Response,
  statusCode: number,
  message: string,
  errors: readonly ApiErrorDetail[],
  requestId: string
): void {
  const payload: ApiErrorResponse = {
    success: false,
    message,
    errors,
    requestId
  };

  response.status(statusCode).json(payload);
}
