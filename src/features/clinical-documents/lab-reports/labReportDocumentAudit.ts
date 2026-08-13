import type { DocumentActionAuditPayload } from '../../document-actions';

export type LabReportDocumentAuditPayload = DocumentActionAuditPayload;

export function emitLabReportDocumentAudit(payload: LabReportDocumentAuditPayload): void {
  window.dispatchEvent(new CustomEvent('lab-report-document-audit', { detail: payload }));
}
