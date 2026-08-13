import type { DocumentContext } from '../document-framework';

export type DocumentActionType = 'preview' | 'print' | 'downloadPdf';
export type DocumentFutureActionType = 'email' | 'archive' | 'digitalSignature';
export type DocumentAuditEvent =
  'preview_opened' | 'print_requested' | 'pdf_download_requested' | 'document_closed';

export interface DocumentActionVisibility {
  readonly preview: boolean;
  readonly print: boolean;
  readonly downloadPdf: boolean;
  readonly email: boolean;
  readonly archive: boolean;
  readonly digitalSignature: boolean;
}

export interface DocumentPrintConfiguration {
  readonly paperSize: 'A4' | 'A5' | 'LETTER' | 'LEGAL';
  readonly orientation: 'portrait' | 'landscape';
  readonly margins: {
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly left: number;
  };
  readonly watermark?: string;
  readonly pageNumbers: boolean;
  readonly printQuality: 'draft' | 'standard' | 'high';
  readonly copies?: number;
  readonly defaultPrinter?: string;
}

export interface DocumentActionAuditPayload {
  readonly event: DocumentAuditEvent;
  readonly templateId: string;
  readonly documentNumber: string;
  readonly occurredAt: string;
  readonly requestId?: string;
  readonly correlationId?: string;
}

export interface DocumentActionDescriptor<TData = Record<string, unknown>> {
  readonly templateId: string;
  readonly title: string;
  readonly documentNumber: string;
  readonly context: DocumentContext<TData>;
  readonly permission: string;
  readonly visibility?: Partial<DocumentActionVisibility>;
  readonly printConfiguration?: Partial<DocumentPrintConfiguration>;
  readonly audit?: (payload: DocumentActionAuditPayload) => void;
  readonly onPdfUnavailable?: (message: string) => void;
  readonly onError?: (message: string) => void;
}

export interface DocumentActionPermissionGuard {
  canExecute(permission: string): boolean;
}
