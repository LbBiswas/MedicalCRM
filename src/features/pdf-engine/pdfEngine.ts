import { PdfCapabilityRegistry, pdfCapabilityRegistry } from './pdfCapabilityRegistry';
import { PdfDownloadPipeline } from './downloadPipeline';
import { PdfFontManager } from './fontManager';
import { PdfHeaderFooterEngine } from './headerFooterEngine';
import { PdfLayoutEngine } from './layoutEngine';
import { PdfMetadataBuilder } from './metadataBuilder';
import { PdfPaginationEngine } from './paginationEngine';
import { pdfLibProvider } from './pdfLibProvider';
import { PdfWatermarkEngine } from './watermarkEngine';
import {
  PdfEngineError,
  type PdfGenerationRequest,
  type PdfGenerationResult,
  type PdfProviderAdapter,
} from './types';

export interface EnterprisePdfEngineDependencies {
  readonly provider?: PdfProviderAdapter;
  readonly capabilityRegistry?: PdfCapabilityRegistry;
  readonly layoutEngine?: PdfLayoutEngine;
  readonly headerFooterEngine?: PdfHeaderFooterEngine;
  readonly paginationEngine?: PdfPaginationEngine;
  readonly fontManager?: PdfFontManager;
  readonly watermarkEngine?: PdfWatermarkEngine;
  readonly metadataBuilder?: PdfMetadataBuilder;
  readonly downloadPipeline?: PdfDownloadPipeline;
}

export class EnterprisePdfEngine {
  private readonly provider: PdfProviderAdapter;

  private readonly capabilityRegistry: PdfCapabilityRegistry;

  private readonly layoutEngine: PdfLayoutEngine;

  private readonly headerFooterEngine: PdfHeaderFooterEngine;

  private readonly paginationEngine: PdfPaginationEngine;

  private readonly fontManager: PdfFontManager;

  private readonly watermarkEngine: PdfWatermarkEngine;

  private readonly metadataBuilder: PdfMetadataBuilder;

  public readonly downloadPipeline: PdfDownloadPipeline;

  public constructor(dependencies: EnterprisePdfEngineDependencies = {}) {
    this.provider = dependencies.provider ?? pdfLibProvider;
    this.capabilityRegistry = dependencies.capabilityRegistry ?? pdfCapabilityRegistry;
    this.layoutEngine = dependencies.layoutEngine ?? new PdfLayoutEngine();
    this.headerFooterEngine = dependencies.headerFooterEngine ?? new PdfHeaderFooterEngine();
    this.paginationEngine = dependencies.paginationEngine ?? new PdfPaginationEngine();
    this.fontManager = dependencies.fontManager ?? new PdfFontManager();
    this.watermarkEngine = dependencies.watermarkEngine ?? new PdfWatermarkEngine();
    this.metadataBuilder = dependencies.metadataBuilder ?? new PdfMetadataBuilder();
    this.downloadPipeline = dependencies.downloadPipeline ?? new PdfDownloadPipeline();
  }

  public async generate(request: PdfGenerationRequest): Promise<PdfGenerationResult> {
    const capabilities = this.capabilityRegistry.getCapabilities(request.source.templateId);

    if (capabilities.length === 0) {
      throw new PdfEngineError(
        'PDF_UNSUPPORTED_DOCUMENT',
        'No PDF capabilities are registered for this template.',
        {
          templateId: request.source.templateId,
        }
      );
    }

    const metadata = capabilities.includes('metadata')
      ? this.metadataBuilder.build(request.source, request.metadata)
      : undefined;
    const watermark =
      capabilities.includes('watermark') && request.watermark
        ? this.watermarkEngine.createConfig(request.watermark)
        : undefined;
    const showPageNumbers = capabilities.includes('pageNumbers');

    try {
      const blob = await this.provider.generate(request.source, {
        layout: this.layoutEngine.createLayout(request.layout),
        headerFooter: this.headerFooterEngine.createConfig(
          request.source,
          request.headerFooter,
          showPageNumbers
        ),
        pagination: this.paginationEngine.createConfig(showPageNumbers),
        font: this.fontManager.createConfig(),
        metadata,
        watermark,
        capabilities,
      });

      return {
        blob,
        providerName: this.provider.name,
        capabilities,
        metadata,
      };
    } catch (error) {
      if (error instanceof PdfEngineError) {
        throw error;
      }

      throw new PdfEngineError('PDF_GENERATION_FAILED', 'PDF generation failed.', {
        cause: error instanceof Error ? error.message : String(error),
      });
    }
  }
}
