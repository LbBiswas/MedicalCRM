import { documentTemplateRegistry } from '../../document-framework';
import { registerPrescriptionDocumentPdfCapabilities } from './prescriptionDocumentPdfCapabilities';
import { prescriptionDocumentTemplate } from './prescriptionDocumentTemplate';

let registered = false;

export function registerPrescriptionDocumentTemplate(): void {
  if (registered) return;

  documentTemplateRegistry.register(prescriptionDocumentTemplate);
  registerPrescriptionDocumentPdfCapabilities();
  registered = true;
}
