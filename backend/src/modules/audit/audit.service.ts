import type { Request } from "express";
import { logger } from "../../config/logger";
import { AuditRepository } from "./audit.repository";

export class AuditService {
  public constructor(private readonly auditRepository = new AuditRepository()) {}

  public async record(
    request: Request,
    action: string,
    resourceType: string,
    resourceId?: string,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    try {
      await this.auditRepository.create({
        requestId: request.context.requestId,
        correlationId: request.context.correlationId,
        actorUserId: request.context.user?.id,
        hospitalId: request.context.hospital?.id,
        action,
        resourceType,
        resourceId,
        metadata,
        ipAddress: request.ip,
        userAgent: request.get("user-agent")
      });
    } catch (error) {
      logger.error({ err: error, requestId: request.context.requestId }, "Audit logging failed");
      throw error;
    }
  }
}

export const auditService = new AuditService();
