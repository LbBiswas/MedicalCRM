import type { PdfPrintConfig } from './types';

export const defaultPdfPrintConfig: PdfPrintConfig = {
  paperSize: 'A4',
  orientation: 'portrait',
  margins: {
    top: 48,
    right: 40,
    bottom: 48,
    left: 40,
  },
  quality: 'standard',
  duplex: false,
  copies: 1,
};
