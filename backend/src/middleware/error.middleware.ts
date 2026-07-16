import type { NextFunction, Request, Response } from "express";
import { logger } from "../config/logger";
import { HTTP_STATUS } from "../shared/constants/app.constants";
import { AppError } from "../shared/errors/app-error";
import { sendError } from "../shared/response/api-response";

export function notFoundMiddleware(
  request: Request,
  _response: Response,
  next: NextFunction
): void {
  next(
    new AppError({
      message: `Route not found: ${request.method} ${request.path}`,
      code: "ROUTE_NOT_FOUND",
      statusCode: HTTP_STATUS.NOT_FOUND
    })
  );
}

export function errorHandler(
  error: unknown,
  request: Request,
  response: Response,
  next: NextFunction
): void {
  void next;
  const requestId = request.context.requestId;

  if (error instanceof AppError) {
    logger.warn(
      {
        requestId,
        code: error.code,
        statusCode: error.statusCode
      },
      error.message
    );

    sendError(response, error.statusCode, error.message, error.details, requestId);
    return;
  }

  logger.error({ requestId, error }, "Unhandled application error");

  const message = "Internal server error";

  sendError(
    response,
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
    message,
    [{ message: "An unexpected error occurred" }],
    requestId
  );
}
