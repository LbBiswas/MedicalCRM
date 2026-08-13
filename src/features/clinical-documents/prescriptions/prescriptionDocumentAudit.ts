import type { DocumentActionAuditPayload } from '../../document-actions';

export type PrescriptionDocumentAuditPayload = DocumentActionAuditPayload;

export function emitPrescriptionDocumentAudit(payload: PrescriptionDocumentAuditPayload): void {
  window.dispatchEvent(new CustomEvent('prescription-document-audit', { detail: payload }));
}
