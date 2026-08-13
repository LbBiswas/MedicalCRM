import type { PdfDocumentSource, PdfMetadata } from './types';

export class PdfMetadataBuilder {
  public build(source: PdfDocumentSource, metadata: Partial<PdfMetadata> = {}): PdfMetadata {
    return {
      hospitalName: metadata.hospitalName,
      documentType: metadata.documentType ?? source.documentType,
      templateVersion: metadata.templateVersion ?? source.templateVersion,
      generatedAt: metadata.generatedAt ?? new Date().toISOString(),
      pageCount: metadata.pageCount,
      generatedBy: metadata.generatedBy,
      hospitalBusinessId: metadata.hospitalBusinessId,
    };
  }
}
