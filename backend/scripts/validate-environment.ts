import { env } from "../src/config/env";
import { logger } from "../src/config/logger";

logger.info({ environment: env.NODE_ENV }, "Environment validation completed");
