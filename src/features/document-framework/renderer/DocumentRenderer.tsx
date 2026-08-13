import type {
  DocumentContext,
  DocumentPageSettings,
  DocumentRenderMode,
  DocumentTemplate,
  DocumentTheme,
} from '../types';
import { WatermarkLayer } from '../components/WatermarkLayer';

interface DocumentRendererProps {
  readonly context: DocumentContext;
  readonly mode: DocumentRenderMode;
  readonly pageSettings: DocumentPageSettings;
  readonly template: DocumentTemplate;
  readonly theme: DocumentTheme;
}

export function DocumentRenderer({
  context,
  mode,
  pageSettings,
  template,
  theme,
}: DocumentRendererProps) {
  const watermark = context.watermark ?? theme.watermark;

  return (
    <article
      className="document-render-surface"
      data-document-mode={mode}
      data-template-id={template.metadata.templateId}
      style={{
        color: theme.textColor,
        fontFamily: theme.fontFamily,
        minHeight: pageSettings.paperSize === 'A4' ? '297mm' : undefined,
        padding: `${pageSettings.margins.top}px ${pageSettings.margins.right}px ${pageSettings.margins.bottom}px ${pageSettings.margins.left}px`,
      }}
    >
      {watermark && <WatermarkLayer text={watermark} />}
      {theme.header}
      {template.render(context)}
      {theme.footer}
    </article>
  );
}
