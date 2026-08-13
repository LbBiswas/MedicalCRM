import {
  documentService,
  type DocumentContext,
  type RenderedDocument,
} from '../document-framework';
import {
  buildDocumentPdfFileName,
  downloadDocumentPdf,
} from '../document-framework/pdf/pdfAdapter';
import { buildDocumentAuditPayload } from './audit';
import { resolveDocumentPrintConfiguration } from './config';
import type { DocumentActionDescriptor, DocumentActionPermissionGuard } from './types';

export class DocumentActionService {
  public constructor(private readonly permissionGuard: DocumentActionPermissionGuard) {}

  public canExecute(descriptor: Pick<DocumentActionDescriptor, 'permission'>): boolean {
    return this.permissionGuard.canExecute(descriptor.permission);
  }

  public preview<TData>(descriptor: DocumentActionDescriptor<TData>): RenderedDocument | undefined {
    if (!this.canExecute(descriptor)) {
      descriptor.onError?.('You do not have permission to preview this document.');
      return undefined;
    }

    descriptor.audit?.(
      buildDocumentAuditPayload({
        event: 'preview_opened',
        templateId: descriptor.templateId,
        documentNumber: descriptor.documentNumber,
      })
    );

    return documentService.render(
      descriptor.templateId,
      descriptor.context as DocumentContext,
      'preview'
    );
  }

  public async print<TData>(descriptor: DocumentActionDescriptor<TData>): Promise<void> {
    if (!this.canExecute(descriptor)) {
      descriptor.onError?.('You do not have permission to print this document.');
      return;
    }

    descriptor.audit?.(
      buildDocumentAuditPayload({
        event: 'print_requested',
        templateId: descriptor.templateId,
        documentNumber: descriptor.documentNumber,
      })
    );

    const printConfiguration = resolveDocumentPrintConfiguration(descriptor.printConfiguration);
    await documentService.print(descriptor.templateId, {
      ...(descriptor.context as DocumentContext),
      pageSettings: {
        ...descriptor.context.pageSettings,
        paperSize: printConfiguration.paperSize,
        orientation: printConfiguration.orientation,
        margins: printConfiguration.margins,
        showPageNumbers: printConfiguration.pageNumbers,
      },
      watermark: printConfiguration.watermark ?? descriptor.context.watermark,
      printOptions: {
        ...descriptor.context.printOptions,
        copies: printConfiguration.copies ?? 1,
      },
    });
  }

  public async downloadPdf<TData>(descriptor: DocumentActionDescriptor<TData>): Promise<void> {
    if (!this.canExecute(descriptor)) {
      descriptor.onError?.('You do not have permission to download this document.');
      return;
    }

    descriptor.audit?.(
      buildDocumentAuditPayload({
        event: 'pdf_download_requested',
        templateId: descriptor.templateId,
        documentNumber: descriptor.documentNumber,
      })
    );

    try {
      const blob = await documentService.renderPdf(
        descriptor.templateId,
        descriptor.context as DocumentContext
      );
      downloadDocumentPdf(buildDocumentPdfFileName(descriptor.documentNumber), blob);
    } catch (error) {
      descriptor.onError?.(error instanceof Error ? error.message : 'Unable to generate document.');
    }
  }

  public close<TData>(descriptor: DocumentActionDescriptor<TData>): void {
    descriptor.audit?.(
      buildDocumentAuditPayload({
        event: 'document_closed',
        templateId: descriptor.templateId,
        documentNumber: descriptor.documentNumber,
      })
    );
  }
}
