import type { DocumentActionAuditPayload, DocumentAuditEvent } from './types';

interface BuildDocumentAuditPayloadInput {
  readonly event: DocumentAuditEvent;
  readonly templateId: string;
  readonly documentNumber: string;
  readonly requestId?: string;
  readonly correlationId?: string;
}

export function buildDocumentAuditPayload({
  event,
  templateId,
  documentNumber,
  requestId,
  correlationId,
}: BuildDocumentAuditPayloadInput): DocumentActionAuditPayload {
  return {
    event,
    templateId,
    documentNumber,
    occurredAt: new Date().toISOString(),
    requestId,
    correlationId,
  };
}
