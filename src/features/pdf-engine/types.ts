export type PdfCapability =
  'watermark' | 'pageNumbers' | 'metadata' | 'digitalSignature' | 'encryption' | 'attachments';

export type PdfPaperSize = 'A4' | 'A5' | 'LETTER' | 'LEGAL';
export type PdfOrientation = 'portrait' | 'landscape';
export type PdfWatermarkKind =
  'ORIGINAL' | 'DUPLICATE' | 'COPY' | 'DRAFT' | 'CANCELLED' | 'REPRINT';

export interface PdfCapabilityDeclaration {
  readonly templateId: string;
  readonly capabilities: readonly PdfCapability[];
  readonly updatedAt: string;
}

export interface PdfDocumentSource {
  readonly templateId: string;
  readonly templateVersion: string;
  readonly documentType: string;
  readonly title: string;
  readonly body: unknown;
}

export interface PdfLayoutSettings {
  readonly paperSize: PdfPaperSize;
  readonly orientation: PdfOrientation;
  readonly margins: {
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly left: number;
  };
}

export interface PdfLayoutModel {
  readonly page: {
    readonly width: number;
    readonly height: number;
  };
  readonly headerArea: PdfRectangle;
  readonly contentArea: PdfRectangle;
  readonly footerArea: PdfRectangle;
}

export interface PdfRectangle {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface PdfHeaderFooterConfig {
  readonly hospitalName?: string;
  readonly logoUrl?: string;
  readonly title: string;
  readonly generatedAt: string;
  readonly version: string;
  readonly showPageNumbers: boolean;
  readonly sealPlaceholder?: boolean;
}

export interface PdfPaginationConfig {
  readonly repeatTableHeaders: boolean;
  readonly pageNumbers: boolean;
  readonly overflowHandling: 'paginate' | 'truncate';
}

export interface PdfFontConfig {
  readonly primaryFamily: string;
  readonly fallbackFamilies: readonly string[];
  readonly supportsUnicode: boolean;
  readonly supportsMedicalSymbols: boolean;
}

export interface PdfWatermarkConfig {
  readonly kind: PdfWatermarkKind;
  readonly text: string;
  readonly opacity: number;
}

export interface PdfMetadata {
  readonly hospitalName?: string;
  readonly documentType: string;
  readonly templateVersion: string;
  readonly generatedAt: string;
  readonly pageCount?: number;
  readonly generatedBy?: string;
  readonly hospitalBusinessId?: string;
}

export interface PdfDownloadRequest {
  readonly fileName: string;
  readonly blob: Blob;
}

export interface PdfPrintConfig {
  readonly paperSize: PdfPaperSize;
  readonly orientation: PdfOrientation;
  readonly margins: PdfLayoutSettings['margins'];
  readonly quality: 'standard' | 'high';
  readonly printerProfile?: string;
  readonly duplex?: boolean;
  readonly copies?: number;
}

export type PdfErrorCode =
  | 'PDF_PROVIDER_UNAVAILABLE'
  | 'PDF_GENERATION_FAILED'
  | 'PDF_DOWNLOAD_FAILED'
  | 'PDF_UNSUPPORTED_DOCUMENT'
  | 'PDF_CONFIGURATION_ERROR';

export class PdfEngineError extends Error {
  public readonly code: PdfErrorCode;

  public readonly details?: Record<string, unknown>;

  public constructor(code: PdfErrorCode, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = 'PdfEngineError';
    this.code = code;
    this.details = details;
  }
}

export interface PdfProviderConfiguration {
  readonly layout: PdfLayoutModel;
  readonly headerFooter: PdfHeaderFooterConfig;
  readonly pagination: PdfPaginationConfig;
  readonly font: PdfFontConfig;
  readonly metadata?: PdfMetadata;
  readonly watermark?: PdfWatermarkConfig;
  readonly capabilities: readonly PdfCapability[];
}

export interface PdfProviderAdapter {
  readonly name: string;
  generate(source: PdfDocumentSource, configuration: PdfProviderConfiguration): Promise<Blob>;
}

export interface PdfGenerationRequest {
  readonly source: PdfDocumentSource;
  readonly layout?: Partial<PdfLayoutSettings>;
  readonly headerFooter?: Partial<PdfHeaderFooterConfig>;
  readonly metadata?: Partial<PdfMetadata>;
  readonly watermark?: PdfWatermarkKind;
}

export interface PdfGenerationResult {
  readonly blob: Blob;
  readonly providerName: string;
  readonly capabilities: readonly PdfCapability[];
  readonly metadata?: PdfMetadata;
}
