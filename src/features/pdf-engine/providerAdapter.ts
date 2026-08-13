import {
  PdfEngineError,
  type PdfDocumentSource,
  type PdfProviderAdapter,
  type PdfProviderConfiguration,
} from './types';

export class UnsupportedPdfProviderAdapter implements PdfProviderAdapter {
  public readonly name = 'unsupported-pdf-provider';

  public async generate(
    _source: PdfDocumentSource,
    _configuration: PdfProviderConfiguration
  ): Promise<Blob> {
    throw new PdfEngineError('PDF_PROVIDER_UNAVAILABLE', 'Unable to generate document.');
  }
}

export const unsupportedPdfProviderAdapter = new UnsupportedPdfProviderAdapter();
