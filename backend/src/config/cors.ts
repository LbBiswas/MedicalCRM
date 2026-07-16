import type { CorsOptions } from "cors";
import { corsOrigins, env } from "./env";

export const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (!origin && env.NODE_ENV !== "production") {
      callback(null, true);
      return;
    }

    if (origin && corsOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error("CORS origin is not allowed"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Hospital-Id",
    "X-Request-Id",
    "X-Correlation-Id"
  ],
  credentials: false,
  maxAge: 600
};
