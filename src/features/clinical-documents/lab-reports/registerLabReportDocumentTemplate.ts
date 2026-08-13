import { documentTemplateRegistry } from '../../document-framework';
import { registerLabReportDocumentPdfCapabilities } from './labReportDocumentPdfCapabilities';
import { labReportDocumentTemplate } from './labReportDocumentTemplate';

let registered = false;

export function registerLabReportDocumentTemplate(): void {
  if (registered) return;

  documentTemplateRegistry.register(labReportDocumentTemplate);
  registerLabReportDocumentPdfCapabilities();
  registered = true;
}
