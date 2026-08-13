import { useMemo } from 'react';
import { documentService, type DocumentService } from '../services/documentService';
import type { DocumentContext, RenderedDocument } from '../types';

export function useDocumentPreview(
  templateId: string,
  context: DocumentContext,
  service: DocumentService = documentService
): RenderedDocument {
  return useMemo(
    () => service.render(templateId, context, 'preview'),
    [context, service, templateId]
  );
}
