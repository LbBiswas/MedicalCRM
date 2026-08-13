import type { PdfLayoutModel, PdfLayoutSettings, PdfPaperSize } from './types';

const PAPER_SIZES: Record<PdfPaperSize, { width: number; height: number }> = {
  A4: { width: 595, height: 842 },
  A5: { width: 420, height: 595 },
  LETTER: { width: 612, height: 792 },
  LEGAL: { width: 612, height: 1008 },
};

export const defaultPdfLayoutSettings: PdfLayoutSettings = {
  paperSize: 'A4',
  orientation: 'portrait',
  margins: {
    top: 48,
    right: 40,
    bottom: 48,
    left: 40,
  },
};

export class PdfLayoutEngine {
  public createLayout(settings: Partial<PdfLayoutSettings> = {}): PdfLayoutModel {
    const resolved = {
      ...defaultPdfLayoutSettings,
      ...settings,
      margins: {
        ...defaultPdfLayoutSettings.margins,
        ...settings.margins,
      },
    };
    const base = PAPER_SIZES[resolved.paperSize];
    const page =
      resolved.orientation === 'landscape'
        ? { width: base.height, height: base.width }
        : { width: base.width, height: base.height };
    const headerHeight = 72;
    const footerHeight = 48;
    const usableWidth = page.width - resolved.margins.left - resolved.margins.right;
    const contentTop = resolved.margins.top + headerHeight;
    const contentBottom = page.height - resolved.margins.bottom - footerHeight;

    return {
      page,
      headerArea: {
        x: resolved.margins.left,
        y: resolved.margins.top,
        width: usableWidth,
        height: headerHeight,
      },
      contentArea: {
        x: resolved.margins.left,
        y: contentTop,
        width: usableWidth,
        height: Math.max(0, contentBottom - contentTop),
      },
      footerArea: {
        x: resolved.margins.left,
        y: page.height - resolved.margins.bottom - footerHeight,
        width: usableWidth,
        height: footerHeight,
      },
    };
  }
}
