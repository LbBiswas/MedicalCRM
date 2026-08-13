import { useEffect } from 'react';
import { PRESCRIPTION_PERMISSIONS } from '../../../constants/prescriptions';
import { SharedDocumentActionToolbar } from '../../document-actions';
import type { DocumentContext } from '../../document-framework';
import { emitPrescriptionDocumentAudit } from './prescriptionDocumentAudit';
import type { PrescriptionDocumentContextData } from './prescriptionDocumentContexts';
import { PRESCRIPTION_DOCUMENT_TEMPLATE_IDS } from './prescriptionDocumentTemplateIds';
import { registerPrescriptionDocumentTemplate } from './registerPrescriptionDocumentTemplate';

interface PrescriptionDocumentActionsProps {
  readonly context: DocumentContext<PrescriptionDocumentContextData>;
}

export function PrescriptionDocumentActions({ context }: PrescriptionDocumentActionsProps) {
  useEffect(() => {
    registerPrescriptionDocumentTemplate();
  }, []);

  return (
    <SharedDocumentActionToolbar
      descriptor={{
        templateId: PRESCRIPTION_DOCUMENT_TEMPLATE_IDS.PRESCRIPTION,
        title: 'Prescription',
        documentNumber: context.metadata.documentNumber ?? 'Prescription',
        context,
        permission: PRESCRIPTION_PERMISSIONS.READ,
        audit: emitPrescriptionDocumentAudit,
      }}
    />
  );
}
