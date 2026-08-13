import { documentTemplateRegistry } from '../../document-framework';
import { registerBillingDocumentPdfCapabilities } from './billingDocumentPdfCapabilities';
import { billingDocumentTemplates } from './billingDocumentTemplates';

let registered = false;

export function registerBillingDocumentTemplates(): void {
  if (registered) {
    return;
  }

  for (const template of billingDocumentTemplates) {
    documentTemplateRegistry.register(template);
  }

  registerBillingDocumentPdfCapabilities();
  registered = true;
}
