import type { ReactNode } from 'react';

export type DocumentTemplateStatus = 'draft' | 'active' | 'deprecated' | 'archived';
export type DocumentPaperSize = 'A4' | 'A5' | 'LETTER' | 'LEGAL';
export type DocumentOrientation = 'portrait' | 'landscape';
export type DocumentRenderMode = 'preview' | 'print' | 'pdf';

export interface DocumentPageSettings {
  readonly paperSize: DocumentPaperSize;
  readonly orientation: DocumentOrientation;
  readonly margins: {
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly left: number;
  };
  readonly showPageNumbers: boolean;
}

export interface DocumentTheme {
  readonly id: string;
  readonly name: string;
  readonly logoUrl?: string;
  readonly letterheadUrl?: string;
  readonly primaryColor: string;
  readonly textColor: string;
  readonly mutedTextColor: string;
  readonly borderColor: string;
  readonly fontFamily: string;
  readonly spacingUnit: number;
  readonly header?: ReactNode;
  readonly footer?: ReactNode;
  readonly watermark?: string;
}

export interface DocumentPartyContext {
  readonly displayName?: string;
  readonly businessIdentifier?: string;
  readonly department?: string;
  readonly contact?: string;
}

export interface DocumentMetadata {
  readonly documentNumber?: string;
  readonly title: string;
  readonly issuedAt?: string;
  readonly locale?: string;
  readonly businessIdentifiers?: Record<string, string>;
  readonly protectedMetadata?: Record<string, unknown>;
}

export interface DocumentContext<TData = Record<string, unknown>> {
  readonly hospital?: DocumentPartyContext;
  readonly patient?: DocumentPartyContext;
  readonly doctor?: DocumentPartyContext;
  readonly metadata: DocumentMetadata;
  readonly data: TData;
  readonly theme?: Partial<DocumentTheme>;
  readonly pageSettings?: Partial<DocumentPageSettings>;
  readonly watermark?: string;
  readonly printOptions?: Partial<PrintOptions>;
  readonly permissions?: readonly string[];
}

export interface PrintOptions {
  readonly copies: number;
  readonly silent: boolean;
}

export interface DocumentTemplateMetadata {
  readonly templateId: string;
  readonly templateName: string;
  readonly version: string;
  readonly supportedDataModel: string;
  readonly status: DocumentTemplateStatus;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly migrationNotes?: string;
}

export interface DocumentTemplateLayout {
  readonly paperSize: DocumentPaperSize;
  readonly orientation: DocumentOrientation;
  readonly requiredFields: readonly string[];
  readonly businessIdentifierFields: readonly string[];
  readonly supportedFields: readonly string[];
}

export interface DocumentTemplate<TData = Record<string, unknown>> {
  readonly metadata: DocumentTemplateMetadata;
  readonly layout: DocumentTemplateLayout;
  readonly theme?: Partial<DocumentTheme>;
  readonly print?: Partial<PrintOptions>;
  readonly requiredPermissions?: readonly string[];
  readonly render: (context: DocumentContext<TData>) => ReactNode;
}

export interface RenderedDocument {
  readonly templateId: string;
  readonly version: string;
  readonly mode: DocumentRenderMode;
  readonly node: ReactNode;
}

export interface PdfAdapter {
  readonly name: string;
  renderPdf(document: RenderedDocument, context: DocumentContext): Promise<Blob>;
}

export interface PrintAdapter {
  readonly name: string;
  preview(document: RenderedDocument): Promise<void>;
  print(document: RenderedDocument, options?: Partial<PrintOptions>): Promise<void>;
}

export interface DocumentValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}
