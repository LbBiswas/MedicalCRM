import type { PdfFontConfig } from './types';

export class PdfFontManager {
  public createConfig(): PdfFontConfig {
    return {
      primaryFamily: 'Inter',
      fallbackFamilies: ['Arial', 'Noto Sans', 'Noto Sans Devanagari'],
      supportsUnicode: true,
      supportsMedicalSymbols: true,
    };
  }
}
