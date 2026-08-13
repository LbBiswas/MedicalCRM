import { documentService, type DocumentContext } from '../../document-framework';
import {
  EnterprisePdfEngine,
  PdfDownloadPipeline,
  type PdfCapability,
  type PdfGenerationResult,
  type PdfProviderAdapter,
} from '../../pdf-engine';
import type { BillingDocumentContextData } from './billingDocumentContexts';
import { documentTitleForTemplate } from './billingDocumentContexts';
import type { BillingDocumentTemplateId } from './billingDocumentTemplateIds';
import { registerBillingDocumentPdfCapabilities } from './billingDocumentPdfCapabilities';

export interface BillingFinancialPdfRequest {
  readonly templateId: BillingDocumentTemplateId;
  readonly context: DocumentContext<BillingDocumentContextData>;
  readonly fileName?: string;
  readonly download?: boolean;
}

export interface BillingFinancialPdfResult extends PdfGenerationResult {
  readonly fileName: string;
}

export class BillingFinancialPdfService {
  private readonly engine: EnterprisePdfEngine;

  private readonly downloadPipeline: PdfDownloadPipeline;

  public constructor(provider?: PdfProviderAdapter) {
    this.downloadPipeline = new PdfDownloadPipeline();
    this.engine = new EnterprisePdfEngine({ provider, downloadPipeline: this.downloadPipeline });
  }

  public async generate(request: BillingFinancialPdfRequest): Promise<BillingFinancialPdfResult> {
    registerBillingDocumentPdfCapabilities();

    const renderedDocument = documentService.render(request.templateId, request.context, 'pdf');
    const title = documentTitleForTemplate(request.templateId);
    const result = await this.engine.generate({
      source: {
        templateId: renderedDocument.templateId,
        templateVersion: renderedDocument.version,
        documentType: title,
        title,
        body: renderedDocument.node,
      },
      layout: request.context.pageSettings,
      headerFooter: {
        title,
        hospitalName: request.context.hospital?.displayName,
        version: renderedDocument.version,
      },
      metadata: {
        hospitalName: request.context.hospital?.displayName,
        documentType: title,
        templateVersion: renderedDocument.version,
        hospitalBusinessId: request.context.hospital?.businessIdentifier,
      },
      watermark: resolveFinancialWatermark(request.context.watermark),
    });
    const fileName =
      request.fileName ?? buildFinancialPdfFileName(title, request.context.metadata.documentNumber);

    if (request.download) {
      this.downloadPipeline.download(this.downloadPipeline.prepare(fileName, result.blob));
    }

    return { ...result, fileName };
  }
}

export function buildFinancialPdfFileName(title: string, documentNumber?: string): string {
  void title;
  const safeNumber = documentNumber?.replace(/[^a-zA-Z0-9-]+/g, '-') ?? 'document';
  return `${safeNumber}.pdf`;
}

export function resolveFinancialWatermark(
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

export const supportedFinancialPdfCapabilities: readonly PdfCapability[] = [
  'watermark',
  'pageNumbers',
  'metadata',
];
