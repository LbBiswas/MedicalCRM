import { Download, Eye, Printer } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button, Dialog, notifyError, notifyInfo } from '../../components/shared';
import { DocumentPreview, type RenderedDocument } from '../document-framework';
import { resolveDocumentActionVisibility } from './config';
import { useDocumentActionService } from './useDocumentActionService';
import type { DocumentActionDescriptor } from './types';

interface SharedDocumentActionToolbarProps<TData = Record<string, unknown>> {
  readonly descriptor: DocumentActionDescriptor<TData>;
}

export function SharedDocumentActionToolbar<TData = Record<string, unknown>>({
  descriptor,
}: SharedDocumentActionToolbarProps<TData>) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDocument, setPreviewDocument] = useState<RenderedDocument | undefined>();
  const actionService = useDocumentActionService(descriptor.permission);
  const visibility = useMemo(
    () => resolveDocumentActionVisibility(descriptor.visibility),
    [descriptor.visibility]
  );

  if (!actionService.canExecute(descriptor)) {
    return null;
  }

  const onError = (message: string) => {
    descriptor.onError?.(message);
    notifyError(message);
  };

  const openPreview = () => {
    const document = actionService.preview({ ...descriptor, onError });
    if (document) {
      setPreviewDocument(document);
      setPreviewOpen(true);
    }
  };

  const closePreview = () => {
    actionService.close(descriptor);
    setPreviewOpen(false);
  };

  const printDocument = () => {
    actionService.print({ ...descriptor, onError }).catch((error: unknown) => {
      onError(error instanceof Error ? error.message : 'Unable to print document');
    });
  };

  const downloadPdf = () => {
    actionService
      .downloadPdf({
        ...descriptor,
        onError,
        onPdfUnavailable: (message) => {
          descriptor.onPdfUnavailable?.(message);
          notifyInfo(message);
        },
      })
      .catch((error: unknown) => {
        onError(error instanceof Error ? error.message : 'Unable to download document');
      });
  };

  return (
    <>
      <div className="flex flex-wrap gap-2" aria-label={`${descriptor.title} document actions`}>
        {visibility.preview && (
          <Button
            type="button"
            variant="secondary"
            onClick={openPreview}
            leftIcon={<Eye className="h-4 w-4" aria-hidden="true" />}
          >
            Preview {descriptor.title}
          </Button>
        )}
        {visibility.print && (
          <Button
            type="button"
            variant="secondary"
            onClick={printDocument}
            leftIcon={<Printer className="h-4 w-4" aria-hidden="true" />}
          >
            Print {descriptor.title}
          </Button>
        )}
        {visibility.downloadPdf && (
          <Button
            type="button"
            variant="secondary"
            onClick={downloadPdf}
            leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
          >
            Download PDF
          </Button>
        )}
      </div>

      <Dialog
        className="max-w-[min(96vw,1100px)]"
        open={previewOpen}
        title={`${descriptor.title} Preview`}
        description="Preview is rendered by the Enterprise Document Framework."
        onClose={closePreview}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={closePreview}>
              Close
            </Button>
            {visibility.print && (
              <Button
                onClick={printDocument}
                leftIcon={<Printer className="h-4 w-4" aria-hidden="true" />}
              >
                Print
              </Button>
            )}
          </div>
        }
      >
        {previewDocument && (
          <DocumentPreview document={previewDocument} label={`${descriptor.title} preview`} />
        )}
      </Dialog>
    </>
  );
}
