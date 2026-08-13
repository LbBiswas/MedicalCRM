import type { DocumentActionVisibility, DocumentPrintConfiguration } from './types';

export const defaultDocumentActionVisibility: DocumentActionVisibility = {
  preview: true,
  print: true,
  downloadPdf: true,
  email: false,
  archive: false,
  digitalSignature: false,
};

export const defaultDocumentPrintConfiguration: DocumentPrintConfiguration = {
  paperSize: 'A4',
  orientation: 'portrait',
  margins: {
    top: 16,
    right: 16,
    bottom: 16,
    left: 16,
  },
  pageNumbers: true,
  printQuality: 'standard',
  copies: 1,
};

export function resolveDocumentActionVisibility(
  visibility?: Partial<DocumentActionVisibility>
): DocumentActionVisibility {
  return {
    ...defaultDocumentActionVisibility,
    ...visibility,
  };
}

export function resolveDocumentPrintConfiguration(
  configuration?: Partial<DocumentPrintConfiguration>
): DocumentPrintConfiguration {
  return {
    ...defaultDocumentPrintConfiguration,
    ...configuration,
    margins: {
      ...defaultDocumentPrintConfiguration.margins,
      ...configuration?.margins,
    },
  };
}
