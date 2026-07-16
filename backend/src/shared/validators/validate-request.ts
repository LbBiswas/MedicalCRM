import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { z, ZodType } from "zod";
import { ValidationError } from "../errors/app-error";

export interface RequestValidationSchemas {
  readonly body?: ZodType<unknown>;
  readonly query?: ZodType<unknown>;
  readonly params?: ZodType<unknown>;
  readonly headers?: ZodType<unknown>;
}

function toValidationDetails(error: z.ZodError): readonly { field: string; message: string }[] {
  return error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message
  }));
}

export function validateRequest(schemas: RequestValidationSchemas): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction) => {
    const bodyValue: unknown = request.body as unknown;
    const queryValue: unknown = request.query;
    const paramsValue: unknown = request.params;
    const headersValue: unknown = request.headers;

    const targets = [
      { key: "body", schema: schemas.body, value: bodyValue },
      { key: "query", schema: schemas.query, value: queryValue },
      { key: "params", schema: schemas.params, value: paramsValue },
      { key: "headers", schema: schemas.headers, value: headersValue }
    ] as const;

    for (const target of targets) {
      if (!target.schema) {
        continue;
      }

      const result = target.schema.safeParse(target.value);
      if (!result.success) {
        next(
          new ValidationError(`Invalid request ${target.key}`, toValidationDetails(result.error))
        );
        return;
      }

      if (target.key !== "headers") {
        Object.defineProperty(request, target.key, {
          value: result.data,
          writable: true,
          enumerable: true,
          configurable: true
        });
      }
    }

    next();
  };
}
