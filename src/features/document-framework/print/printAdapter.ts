import type { PrintAdapter, PrintOptions, RenderedDocument } from '../types';
import { EnterprisePrintRenderer } from './printRenderer';

type PrintRendererPort = Pick<EnterprisePrintRenderer, 'print'>;

export class BrowserPrintAdapter implements PrintAdapter {
  public readonly name = 'browser-print-adapter';

  public constructor(
    private readonly renderer: PrintRendererPort = new EnterprisePrintRenderer()
  ) {}

  public async preview(_document: RenderedDocument): Promise<void> {
    return Promise.resolve();
  }

  public async print(_document: RenderedDocument, options?: Partial<PrintOptions>): Promise<void> {
    await this.renderer.print(_document, options);
  }
}

export const defaultPrintAdapter = new BrowserPrintAdapter();
