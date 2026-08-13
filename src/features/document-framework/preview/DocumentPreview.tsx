import type { RenderedDocument } from '../types';

interface DocumentPreviewProps {
  readonly document: RenderedDocument;
  readonly label?: string;
}

export function DocumentPreview({ document, label = 'Document preview' }: DocumentPreviewProps) {
  return (
    <section aria-label={label} className="document-preview-viewport">
      <div className="document-preview-paper">{document.node}</div>
    </section>
  );
}
