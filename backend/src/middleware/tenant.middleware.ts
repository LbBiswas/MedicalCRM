import type { NextFunction, Request, Response } from "express";
import { AppError } from "../shared/errors/app-error";
import { HTTP_STATUS } from "../shared/constants/app.constants";

export function tenantMiddleware(request: Request, _response: Response, next: NextFunction): void {
  const hospitalId = request.header("X-Hospital-Id");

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

  request.context = {
    ...request.context,
    hospital: {
      id: hospitalId,
      code: hospitalId
    }
  };

  next();
}
