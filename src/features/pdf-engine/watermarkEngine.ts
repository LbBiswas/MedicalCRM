import type { PdfWatermarkConfig, PdfWatermarkKind } from './types';

const WATERMARK_TEXT: Record<PdfWatermarkKind, string> = {
  ORIGINAL: 'Original',
  DUPLICATE: 'Duplicate',
  COPY: 'Copy',
  DRAFT: 'Draft',
  CANCELLED: 'Cancelled',
  REPRINT: 'Reprint',
};

export class PdfWatermarkEngine {
  public createConfig(kind: PdfWatermarkKind): PdfWatermarkConfig {
    return {
      kind,
      text: WATERMARK_TEXT[kind],
      opacity: kind === 'ORIGINAL' ? 0.04 : 0.12,
    };
  }
}
