import compression from "compression";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { corsOptions } from "./config/cors";
import { env } from "./config/env";
import { helmetOptions } from "./config/security";
import { openApiDocument } from "./docs/openapi";
import {
  accessLogMiddleware,
  errorHandler,
  internalAccessMiddleware,
  notFoundMiddleware,
  rateLimitMiddleware,
  requestContextMiddleware
} from "./middleware";
import { apiRouter } from "./routes";

export function createApp(): express.Express {
  const app = express();

  app.disable("x-powered-by");

  app.use(requestContextMiddleware);
  app.use(helmet(helmetOptions));
  app.use(cors(corsOptions));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: false, limit: "1mb" }));
  app.use(rateLimitMiddleware);
  app.use(accessLogMiddleware);
  app.use(compression());

  app.use(env.API_PREFIX, apiRouter);
  app.use(`${env.API_PREFIX}/v1`, apiRouter);
  app.use(
    `${env.API_PREFIX}/docs`,
    internalAccessMiddleware,
    swaggerUi.serve,
    swaggerUi.setup(openApiDocument)
  );

  app.use(notFoundMiddleware);
  app.use(errorHandler);

  return app;
}
