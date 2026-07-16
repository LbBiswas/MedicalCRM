import rateLimit from "express-rate-limit";
import { env } from "../config/env";
import { HTTP_STATUS } from "../shared/constants/app.constants";

export const rateLimitMiddleware = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.RATE_LIMIT_MAX,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests",
    errors: [{ message: "Rate limit exceeded" }],
    requestId: ""
  },
  statusCode: HTTP_STATUS.TOO_MANY_REQUESTS
});
