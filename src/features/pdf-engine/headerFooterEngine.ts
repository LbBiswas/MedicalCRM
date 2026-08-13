import type { PdfDocumentSource, PdfHeaderFooterConfig } from './types';

export class PdfHeaderFooterEngine {
  public createConfig(
    source: PdfDocumentSource,
    config: Partial<PdfHeaderFooterConfig> = {},
    showPageNumbers = false
  ): PdfHeaderFooterConfig {
    return {
      title: config.title ?? source.title,
      generatedAt: config.generatedAt ?? new Date().toISOString(),
      version: config.version ?? source.templateVersion,
      hospitalName: config.hospitalName,
      logoUrl: config.logoUrl,
      showPageNumbers,
      sealPlaceholder: config.sealPlaceholder ?? true,
    };
  }
}
