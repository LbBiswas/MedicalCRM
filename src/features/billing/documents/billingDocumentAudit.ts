export type BillingDocumentAuditEvent =
  'preview_opened' | 'print_requested' | 'pdf_download_requested' | 'document_closed';

export interface BillingDocumentAuditPayload {
  readonly event: BillingDocumentAuditEvent;
  readonly templateId: string;
  readonly documentNumber: string;
  readonly occurredAt: string;
}

export function emitBillingDocumentAudit(payload: BillingDocumentAuditPayload): void {
  window.dispatchEvent(new CustomEvent('billing-document-audit', { detail: payload }));
}
