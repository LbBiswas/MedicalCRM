import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { TransactionClient } from "../../database/transaction";

export interface AuditLogInput {
  readonly requestId?: string;
  readonly correlationId?: string;
  readonly actorUserId?: string;
  readonly hospitalId?: string;
  readonly action: string;
  readonly resourceType: string;
  readonly resourceId?: string;
  readonly metadata?: Record<string, unknown>;
  readonly ipAddress?: string;
  readonly userAgent?: string;
}

export class AuditRepository {
  public constructor(private readonly client: PrismaClient | TransactionClient = prisma) {}

  public async create(input: AuditLogInput): Promise<void> {
    await this.client.auditLog.create({
      data: {
        requestId: input.requestId,
        correlationId: input.correlationId,
        actorUserId: input.actorUserId,
        hospitalId: input.hospitalId,
        action: input.action,
        resourceType: input.resourceType,
        resourceId: input.resourceId,
        metadata: (input.metadata ?? {}) as Prisma.InputJsonObject,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent
      }
    });
  }
}
