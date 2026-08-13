import { pdfCapabilityRegistry, type PdfCapability } from '../../pdf-engine';
import { LAB_REPORT_DOCUMENT_TEMPLATE_IDS } from './labReportDocumentTemplateIds';

const labReportPdfCapabilities: readonly PdfCapability[] = ['watermark', 'pageNumbers', 'metadata'];

export function registerLabReportDocumentPdfCapabilities(): void {
  pdfCapabilityRegistry.register({
    templateId: LAB_REPORT_DOCUMENT_TEMPLATE_IDS.LAB_REPORT,
    capabilities: labReportPdfCapabilities,
    updatedAt: '2026-07-29T00:00:00.000Z',
  });
}
