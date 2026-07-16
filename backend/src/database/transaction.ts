import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "./prisma";

export type TransactionClient = Prisma.TransactionClient;

export async function runInTransaction<TResult>(
  operation: (client: TransactionClient) => Promise<TResult>
): Promise<TResult> {
  return prisma.$transaction(async (client: TransactionClient) => operation(client));
}

export abstract class BaseRepository {
  protected readonly client: PrismaClient;

  protected constructor(client: PrismaClient = prisma) {
    this.client = client;
  }
}
