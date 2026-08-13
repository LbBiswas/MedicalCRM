import {
  EnterprisePdfEngine,
  PdfDownloadPipeline,
  PdfEngineError,
  type PdfGenerationRequest,
} from '../../pdf-engine';
import type { DocumentContext, PdfAdapter, RenderedDocument } from '../types';

export class UnsupportedPdfAdapter implements PdfAdapter {
  public readonly name = 'unsupported-pdf-adapter';

  public async renderPdf(_document: RenderedDocument, _context: DocumentContext): Promise<Blob> {
    throw new Error('PDF rendering requires a configured PDF adapter implementation.');
  }
}

export class EnterpriseDocumentPdfAdapter implements PdfAdapter {
  public readonly name = 'enterprise-pdf-engine-adapter';

  private readonly engine = new EnterprisePdfEngine();

  public async renderPdf(document: RenderedDocument, context: DocumentContext): Promise<Blob> {
    const result = await this.engine.generate(buildPdfGenerationRequest(document, context));
    return result.blob;
  }
}

export function buildDocumentPdfFileName(documentNumber?: string): string {
  const safeNumber = documentNumber?.replace(/[^a-zA-Z0-9-]+/g, '-') || 'document';
  return `${safeNumber}.pdf`;
}

export function downloadDocumentPdf(fileName: string, blob: Blob): void {
  const pipeline = new PdfDownloadPipeline();
  pipeline.download(pipeline.prepare(fileName, blob));
}

function buildPdfGenerationRequest(
  document: RenderedDocument,
  context: DocumentContext
): PdfGenerationRequest {
  const title = context.metadata.title || document.templateId;
  const documentNumber = context.metadata.documentNumber;
  if (!documentNumber) {
    throw new PdfEngineError(
      'PDF_CONFIGURATION_ERROR',
      'PDF generation requires a business document number.'
    );
  }

  return {
    source: {
      templateId: document.templateId,
      templateVersion: document.version,
      documentType: title,
      title: `${title} ${documentNumber}`,
      body: document.node,
    },
    layout: context.pageSettings,
    headerFooter: {
      title,
      hospitalName: context.hospital?.displayName,
      version: document.version,
    },
    metadata: {
      hospitalName: context.hospital?.displayName,
      documentType: title,
      templateVersion: document.version,
      hospitalBusinessId: context.hospital?.businessIdentifier,
    },
    watermark: resolveWatermark(context.watermark),
  };
}

function resolveWatermark(
  watermark?: string
): 'ORIGINAL' | 'DUPLICATE' | 'COPY' | 'DRAFT' | 'CANCELLED' | 'REPRINT' {
  const normalized = watermark?.trim().toUpperCase();
  if (
    normalized === 'DUPLICATE' ||
    normalized === 'COPY' ||
    normalized === 'DRAFT' ||
    normalized === 'CANCELLED' ||
    normalized === 'REPRINT'
  ) {
    return normalized;
  }

  return 'ORIGINAL';
}

export const defaultPdfAdapter = new EnterpriseDocumentPdfAdapter();
