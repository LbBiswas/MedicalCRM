import { DocumentRenderer } from '../renderer/DocumentRenderer';
import {
  documentTemplateRegistry,
  type DocumentTemplateRegistry,
} from '../registry/templateRegistry';
import { documentThemeEngine, type DocumentThemeEngine } from '../theme/themeEngine';
import type { DocumentContext, DocumentRenderMode, RenderedDocument } from '../types';
import { assertBusinessIdentifierPolicy } from '../utils/identifiers';

export class DocumentEngine {
  public constructor(
    private readonly registry: DocumentTemplateRegistry = documentTemplateRegistry,
    private readonly themeEngine: DocumentThemeEngine = documentThemeEngine
  ) {}

  public render(
    templateId: string,
    context: DocumentContext,
    mode: DocumentRenderMode = 'preview'
  ): RenderedDocument {
    const template = this.registry.resolveRenderable(templateId);
    this.validateContext(context);

    const theme = this.themeEngine.resolveTheme(template, context);
    const pageSettings = this.themeEngine.resolvePageSettings(template, context);

    return {
      templateId: template.metadata.templateId,
      version: template.metadata.version,
      mode,
      node: (
        <DocumentRenderer
          context={context}
          mode={mode}
          pageSettings={pageSettings}
          template={template}
          theme={theme}
        />
      ),
    };
  }

  private validateContext(context: DocumentContext): void {
    assertBusinessIdentifierPolicy(context.metadata.businessIdentifiers ?? {}, 'Document metadata');
    assertBusinessIdentifierPolicy(
      {
        hospital: context.hospital?.businessIdentifier,
        patient: context.patient?.businessIdentifier,
        doctor: context.doctor?.businessIdentifier,
      },
      'Document context'
    );
  }
}

export const documentEngine = new DocumentEngine();
