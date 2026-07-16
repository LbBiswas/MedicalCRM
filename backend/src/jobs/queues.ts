import { Queue } from "bullmq";
import { env } from "../config/env";
import { redisConnection } from "./redis";

export const queueNames = {
  health: `${env.NODE_ENV}:health`
} as const;

export const healthQueue = new Queue(queueNames.health, {
  connection: redisConnection
});

export async function closeQueues(): Promise<void> {
  await healthQueue.close();
}
