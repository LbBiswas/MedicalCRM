import { Queue } from "bullmq";
import { env } from "../config/env";
import { redisConnection } from "./redis";

const queuePrefix = env.NODE_ENV.replace(/[:\s]/g, "-");

export const queueNames = {
  health: `${queuePrefix}-health`
} as const;

export const healthQueue = new Queue(queueNames.health, {
  connection: redisConnection
});

export async function closeQueues(): Promise<void> {
  await healthQueue.close();
}
