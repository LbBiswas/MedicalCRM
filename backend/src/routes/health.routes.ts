import { Router } from "express";
import { env } from "../config/env";
import { checkDatabaseConnection } from "../database/prisma";
import { checkRedisConnection } from "../jobs/redis";
import { internalAccessMiddleware } from "../middleware";
import { HTTP_STATUS } from "../shared/constants/app.constants";
import { sendSuccess } from "../shared/response/api-response";
import { asyncHandler } from "../shared/utils/async-handler";

export const healthRouter = Router();

healthRouter.get(
  "/health",
  asyncHandler((_request, response) => {
    sendSuccess(response, HTTP_STATUS.OK, "Service is healthy", {
      status: "ok",
      environment: env.NODE_ENV
    });
  })
);

healthRouter.get(
  "/ready",
  internalAccessMiddleware,
  asyncHandler(async (_request, response) => {
    const [database, redis] = await Promise.all([
      checkDatabaseConnection(),
      checkRedisConnection()
    ]);
    const ready = database && redis;

    sendSuccess(
      response,
      ready ? HTTP_STATUS.OK : HTTP_STATUS.SERVICE_UNAVAILABLE,
      ready ? "Service is ready" : "Service is not ready",
      {
        status: ready ? "ready" : "not_ready",
        checks: {
          database: database ? "ok" : "unavailable",
          redis: redis ? "ok" : "unavailable"
        }
      }
    );
  })
);
