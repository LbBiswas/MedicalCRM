import { renderToStaticMarkup } from 'react-dom/server';
import type { PrintOptions, RenderedDocument } from '../types';
import { buildEnterprisePrintStyles } from './printStyles';

export class EnterprisePrintRenderer {
  public async print(document: RenderedDocument, options?: Partial<PrintOptions>): Promise<void> {
    if (options?.silent) {
      throw new Error('Silent printing is not supported by the browser print adapter.');
    }

    const frame = this.createPrintFrame();

    try {
      this.writeDocument(frame, document);
      await this.waitForReady(frame);
      this.focusAndPrint(frame);
    } finally {
      window.setTimeout(() => {
        frame.remove();
      }, 0);
    }
  }

  private createPrintFrame(): HTMLIFrameElement {
    const frame = window.document.createElement('iframe');
    frame.setAttribute('title', 'Enterprise document print surface');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.border = '0';
    frame.style.height = '0';
    frame.style.position = 'fixed';
    frame.style.right = '0';
    frame.style.bottom = '0';
    frame.style.width = '0';
    window.document.body.appendChild(frame);
    return frame;
  }

  private writeDocument(frame: HTMLIFrameElement, document: RenderedDocument): void {
    const printDocument = frame.contentDocument;
    if (!printDocument) {
      throw new Error('Unable to create an isolated print document.');
    }

    printDocument.open();
    printDocument.write(`
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${escapeHtml(document.templateId)}</title>
          <style>${buildEnterprisePrintStyles()}</style>
        </head>
        <body>
          <main data-enterprise-print-root>
            ${renderToStaticMarkup(<>{document.node}</>)}
          </main>
        </body>
      </html>
    `);
    printDocument.close();
  }

  private waitForReady(frame: HTMLIFrameElement): Promise<void> {
    const printWindow = frame.contentWindow;

    if (!printWindow) {
      return Promise.reject(new Error('Unable to access isolated print window.'));
    }

    if (frame.contentDocument?.readyState === 'complete') {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      printWindow.setTimeout(resolve, 0);
    });
  }

  private focusAndPrint(frame: HTMLIFrameElement): void {
    const printWindow = frame.contentWindow;
    if (!printWindow) {
      throw new Error('Unable to access isolated print window.');
    }

    printWindow.focus();
    printWindow.print();
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
