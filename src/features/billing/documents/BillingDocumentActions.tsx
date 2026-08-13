import { Download } from 'lucide-react';
import { useEffect } from 'react';
import { Button, notifyInfo } from '../../../components/shared';
import { usePermission } from '../../../hooks/usePermission';
import { SharedDocumentActionToolbar } from '../../document-actions';
import { buildDocumentAuditPayload } from '../../document-actions/audit';
import type { DocumentContext } from '../../document-framework';
import { emitBillingDocumentAudit } from './billingDocumentAudit';
import {
  documentTitleForTemplate,
  type BillingDocumentContextData,
} from './billingDocumentContexts';
import { BillingFinancialPdfService } from './billingFinancialPdfService';
import type { BillingDocumentTemplateId } from './billingDocumentTemplateIds';
import { registerBillingDocumentTemplates } from './registerBillingDocumentTemplates';

interface BillingDocumentActionsProps {
  readonly templateId: BillingDocumentTemplateId;
  readonly context: DocumentContext<BillingDocumentContextData>;
  readonly permission: string;
}

export function BillingDocumentActions({
  templateId,
  context,
  permission,
}: BillingDocumentActionsProps) {
  const title = documentTitleForTemplate(templateId);
  const canReadDocument = usePermission(permission);
  const actionDescriptor = {
    templateId,
    title,
    documentNumber: context.metadata.documentNumber ?? title,
    context,
    permission,
    audit: emitBillingDocumentAudit,
  };

  useEffect(() => {
    registerBillingDocumentTemplates();
  }, []);

  const downloadPdf = () => {
    emitBillingDocumentAudit(
      buildDocumentAuditPayload({
        event: 'pdf_download_requested',
        templateId,
        documentNumber: context.metadata.documentNumber ?? title,
      })
    );

    const pdfService = new BillingFinancialPdfService();
    pdfService
      .generate({
        templateId,
        context,
        download: true,
      })
      .catch((error: unknown) => {
        const message =
          error instanceof Error
            ? error.message
            : 'PDF provider is not configured yet. Preview and browser print are available.';
        notifyInfo(message);
      });
  };

  return (
    <div className="flex flex-wrap gap-2">
      <SharedDocumentActionToolbar
        descriptor={{
          ...actionDescriptor,
          visibility: {
            downloadPdf: false,
          },
        }}
      />
      {canReadDocument && (
        <Button
          type="button"
          variant="secondary"
          onClick={downloadPdf}
          leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
        >
          Download PDF
        </Button>
      )}
    </div>
  );
}
