import { HTTP_STATUS } from "../constants/app.constants";
import type { ApiErrorDetail } from "../types/api-response";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details: readonly ApiErrorDetail[];
  public readonly expose: boolean;

  public constructor(params: {
    message: string;
    code: string;
    statusCode?: number;
    details?: readonly ApiErrorDetail[];
    expose?: boolean;
  }) {
    super(params.message);
    this.name = "AppError";
    this.statusCode = params.statusCode ?? HTTP_STATUS.INTERNAL_SERVER_ERROR;
    this.code = params.code;
    this.details = params.details ?? [];
    this.expose = params.expose ?? this.statusCode < HTTP_STATUS.INTERNAL_SERVER_ERROR;
  }
}

export class ValidationError extends AppError {
  public constructor(message: string, details: readonly ApiErrorDetail[]) {
    super({
      message,
      code: "VALIDATION_ERROR",
      statusCode: HTTP_STATUS.BAD_REQUEST,
      details
    });
  }
}

export class AuthenticationError extends AppError {
  public constructor(message = "Authentication required") {
    super({
      message,
      code: "AUTHENTICATION_ERROR",
      statusCode: HTTP_STATUS.UNAUTHORIZED
    });
  }
}

export class AuthorizationError extends AppError {
  public constructor(message = "Permission denied") {
    super({
      message,
      code: "AUTHORIZATION_ERROR",
      statusCode: HTTP_STATUS.FORBIDDEN
    });
  }
}

export class NotFoundError extends AppError {
  public constructor(message = "Resource not found") {
    super({
      message,
      code: "NOT_FOUND",
      statusCode: HTTP_STATUS.NOT_FOUND
    });
  }
}

export class ConflictError extends AppError {
  public constructor(message = "Resource conflict") {
    super({
      message,
      code: "CONFLICT",
      statusCode: HTTP_STATUS.CONFLICT
    });
  }
}

export class BusinessRuleError extends AppError {
  public constructor(message: string) {
    super({
      message,
      code: "BUSINESS_RULE_ERROR",
      statusCode: HTTP_STATUS.UNPROCESSABLE_ENTITY
    });
  }
}
