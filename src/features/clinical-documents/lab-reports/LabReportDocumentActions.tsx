import { useEffect } from 'react';
import { LABORATORY_PERMISSIONS } from '../../laboratory/permissions';
import { SharedDocumentActionToolbar } from '../../document-actions';
import type { DocumentContext } from '../../document-framework';
import { emitLabReportDocumentAudit } from './labReportDocumentAudit';
import type { LabReportDocumentContextData } from './labReportDocumentContexts';
import { LAB_REPORT_DOCUMENT_TEMPLATE_IDS } from './labReportDocumentTemplateIds';
import { registerLabReportDocumentTemplate } from './registerLabReportDocumentTemplate';

interface LabReportDocumentActionsProps {
  readonly context: DocumentContext<LabReportDocumentContextData>;
}

export function LabReportDocumentActions({ context }: LabReportDocumentActionsProps) {
  useEffect(() => {
    registerLabReportDocumentTemplate();
  }, []);

  return (
    <SharedDocumentActionToolbar
      descriptor={{
        templateId: LAB_REPORT_DOCUMENT_TEMPLATE_IDS.LAB_REPORT,
        title: 'Lab Report',
        documentNumber: context.metadata.documentNumber ?? 'Lab Report',
        context,
        permission: LABORATORY_PERMISSIONS.LAB_RESULTS_READ,
        audit: emitLabReportDocumentAudit,
      }}
    />
  );
}
