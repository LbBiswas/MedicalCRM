import { documentEngine, type DocumentEngine } from '../engine/documentEngine';
import { defaultPdfAdapter } from '../pdf/pdfAdapter';
import { defaultPrintAdapter } from '../print/printAdapter';
import type {
  DocumentContext,
  DocumentRenderMode,
  PdfAdapter,
  PrintAdapter,
  RenderedDocument,
} from '../types';

export class DocumentService {
  public constructor(
    private readonly engine: DocumentEngine = documentEngine,
    private readonly pdfAdapter: PdfAdapter = defaultPdfAdapter,
    private readonly printAdapter: PrintAdapter = defaultPrintAdapter
  ) {}

  public render(
    templateId: string,
    context: DocumentContext,
    mode: DocumentRenderMode = 'preview'
  ): RenderedDocument {
    return this.engine.render(templateId, context, mode);
  }

  public renderPdf(templateId: string, context: DocumentContext): Promise<Blob> {
    return this.pdfAdapter.renderPdf(this.render(templateId, context, 'pdf'), context);
  }

  public print(templateId: string, context: DocumentContext): Promise<void> {
    return this.printAdapter.print(this.render(templateId, context, 'print'), context.printOptions);
  }
}

export const documentService = new DocumentService();
