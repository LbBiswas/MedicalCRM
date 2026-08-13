import { pdfCapabilityRegistry, type PdfCapability } from '../../pdf-engine';
import { PRESCRIPTION_DOCUMENT_TEMPLATE_IDS } from './prescriptionDocumentTemplateIds';

const prescriptionPdfCapabilities: readonly PdfCapability[] = [
  'watermark',
  'pageNumbers',
  'metadata',
];

export function registerPrescriptionDocumentPdfCapabilities(): void {
  pdfCapabilityRegistry.register({
    templateId: PRESCRIPTION_DOCUMENT_TEMPLATE_IDS.PRESCRIPTION,
    capabilities: prescriptionPdfCapabilities,
    updatedAt: '2026-07-29T00:00:00.000Z',
  });
}
