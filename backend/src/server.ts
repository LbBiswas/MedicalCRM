import { createServer } from "node:http";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { disconnectDatabase } from "./database/prisma";
import { closeQueues } from "./jobs/queues";
import { disconnectRedis } from "./jobs/redis";
import { createApp } from "./app";

const app = createApp();
const server = createServer(app);

server.listen(env.PORT, () => {
  logger.info({ port: env.PORT, apiPrefix: env.API_PREFIX }, "Backend server started");
});

function shutdown(signal: string): void {
  logger.info({ signal }, "Backend server shutting down");

  server.close(() => {
    void Promise.all([closeQueues(), disconnectRedis(), disconnectDatabase()]).finally(() => {
      process.exit(0);
    });
  });
}

process.on("SIGINT", () => {
  shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});
