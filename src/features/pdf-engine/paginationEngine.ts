import type { PdfPaginationConfig } from './types';

export class PdfPaginationEngine {
  public createConfig(pageNumbersEnabled: boolean): PdfPaginationConfig {
    return {
      repeatTableHeaders: true,
      pageNumbers: pageNumbersEnabled,
      overflowHandling: 'paginate',
    };
  }
}
