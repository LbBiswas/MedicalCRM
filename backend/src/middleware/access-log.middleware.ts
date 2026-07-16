import pinoHttp from "pino-http";
import type { IncomingMessage } from "node:http";
import { logger } from "../config/logger";
import type { RequestContext } from "../shared/types/request-context";

type IncomingMessageWithContext = IncomingMessage & {
  readonly context?: RequestContext;
};

export const accessLogMiddleware = pinoHttp({
  logger,
  customProps(request) {
    const requestWithContext = request as IncomingMessageWithContext;

    return {
      requestId: requestWithContext.context?.requestId,
      correlationId: requestWithContext.context?.correlationId,
      userId: requestWithContext.context?.user?.id,
      hospitalId: requestWithContext.context?.hospital?.id
    };
  }
});
