import { PrismaClient } from "@prisma/client";
import type { Prisma } from "@prisma/client";
import { logger } from "../config/logger";

export const prisma = new PrismaClient({
  log: [
    { emit: "event", level: "error" },
    { emit: "event", level: "warn" }
  ]
});

prisma.$on("error", (event: Prisma.LogEvent) => {
  logger.error({ target: event.target }, "Prisma client error");
});

prisma.$on("warn", (event: Prisma.LogEvent) => {
  logger.warn({ message: event.message, target: event.target }, "Prisma client warning");
});

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await prisma.$connect();
    return true;
  } catch (error) {
    logger.warn({ error }, "Database readiness check failed");
    return false;
  }
}

export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}
