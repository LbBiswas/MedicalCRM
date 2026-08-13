import { pdfCapabilityRegistry, type PdfCapability } from '../../pdf-engine';
import {
  BILLING_DOCUMENT_TEMPLATE_IDS,
  type BillingDocumentTemplateId,
} from './billingDocumentTemplateIds';

const financialDocumentPdfCapabilities: readonly PdfCapability[] = [
  'watermark',
  'pageNumbers',
  'metadata',
];

export function registerBillingDocumentPdfCapabilities(): void {
  const updatedAt = '2026-07-29T00:00:00.000Z';

  for (const templateId of Object.values(BILLING_DOCUMENT_TEMPLATE_IDS)) {
    pdfCapabilityRegistry.register({
      templateId,
      capabilities: financialDocumentPdfCapabilities,
      updatedAt,
    });
  }
}

export function getBillingDocumentPdfCapabilities(
  templateId: BillingDocumentTemplateId
): readonly PdfCapability[] {
  return pdfCapabilityRegistry.getCapabilities(templateId);
}
