import dotenv from "dotenv";
import { z } from "zod";
import { DEFAULT_API_PREFIX } from "../shared/constants/app.constants";

dotenv.config();

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(4000),
    API_PREFIX: z.string().min(1).default(DEFAULT_API_PREFIX),
    DATABASE_URL: z.string().min(1),
    REDIS_URL: z.string().min(1).default("redis://localhost:6379"),
    JWT_ACCESS_SECRET: z.string().min(32),
    JWT_REFRESH_SECRET: z.string().min(32),
    ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(900),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),
    AUTH_FAILED_LOGIN_LIMIT: z.coerce.number().int().positive().default(5),
    AUTH_LOCKOUT_MINUTES: z.coerce.number().int().positive().default(15),
    CORS_ORIGINS: z.string().min(1).default("http://localhost:5173"),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
      .default("info"),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60000),
    RATE_LIMIT_MAX: z.coerce.number().int().positive().default(120),
    INTERNAL_ACCESS_TOKEN: z.string().min(32).optional()
  })
  .superRefine((value, context) => {
    if (value.NODE_ENV === "production" && !value.INTERNAL_ACCESS_TOKEN) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["INTERNAL_ACCESS_TOKEN"],
        message: "INTERNAL_ACCESS_TOKEN is required in production"
      });
    }
  });

export type AppEnvironment = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const formatted = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid backend environment configuration: ${formatted}`);
}

export const env = parsed.data;

export const corsOrigins = env.CORS_ORIGINS.split(",")
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0);
