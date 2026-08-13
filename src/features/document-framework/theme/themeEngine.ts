import { DEFAULT_DOCUMENT_THEME, DEFAULT_PAGE_SETTINGS } from '../config/defaultDocumentConfig';
import type {
  DocumentContext,
  DocumentPageSettings,
  DocumentTheme,
  DocumentTemplate,
} from '../types';

export class DocumentThemeEngine {
  public resolveTheme(template: DocumentTemplate, context: DocumentContext): DocumentTheme {
    return {
      ...DEFAULT_DOCUMENT_THEME,
      ...template.theme,
      ...context.theme,
    };
  }

  public resolvePageSettings(
    template: DocumentTemplate,
    context: DocumentContext
  ): DocumentPageSettings {
    return {
      ...DEFAULT_PAGE_SETTINGS,
      paperSize: template.layout.paperSize,
      orientation: template.layout.orientation,
      ...context.pageSettings,
      margins: {
        ...DEFAULT_PAGE_SETTINGS.margins,
        ...context.pageSettings?.margins,
      },
    };
  }
}

export const documentThemeEngine = new DocumentThemeEngine();
