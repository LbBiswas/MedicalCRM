import IORedis from "ioredis";
import { env } from "../config/env";
import { logger } from "../config/logger";

export const redisConnection = new IORedis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
  lazyConnect: true
});

redisConnection.on("error", (error: Error) => {
  logger.warn({ error }, "Redis client error");
});

export async function checkRedisConnection(): Promise<boolean> {
  try {
    if (redisConnection.status === "wait") {
      await redisConnection.connect();
    }

    await redisConnection.ping();
    return true;
  } catch (error) {
    logger.warn({ error }, "Redis readiness check failed");
    return false;
  }
}

export async function disconnectRedis(): Promise<void> {
  if (redisConnection.status !== "end") {
    await redisConnection.quit();
  }
}
