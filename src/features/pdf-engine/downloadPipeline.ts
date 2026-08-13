import { PdfEngineError, type PdfDownloadRequest } from './types';

export class PdfDownloadPipeline {
  public prepare(fileName: string, blob: Blob): PdfDownloadRequest {
    if (!fileName.trim()) {
      throw new PdfEngineError('PDF_CONFIGURATION_ERROR', 'PDF download requires a file name.');
    }

    return { fileName, blob };
  }

  public download(request: PdfDownloadRequest): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      throw new PdfEngineError(
        'PDF_DOWNLOAD_FAILED',
        'PDF download is only available in a browser context.'
      );
    }

    const url = window.URL.createObjectURL(request.blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = request.fileName;
    anchor.click();
    window.URL.revokeObjectURL(url);
  }
}
