export const documentStyleTokens = {
  colorText: '#111827',
  colorMuted: '#6b7280',
  colorBorder: '#d1d5db',
  colorBorderMuted: '#e5e7eb',
  colorSurfaceMuted: '#f3f4f6',
  fontFamily: 'Inter, Arial, sans-serif',
  fontSizeCaption: '11px',
  fontSizeBody: '13px',
  fontSizeTitle: '22px',
  spacingXs: '4px',
  spacingSm: '8px',
  spacingMd: '14px',
  spacingLg: '22px',
  tablePaddingY: '7px',
  tablePaddingX: '10px',
} as const;

export function buildEnterpriseDocumentStyles(): string {
  return `
    .document-page {
      color: ${documentStyleTokens.colorText};
      font-family: ${documentStyleTokens.fontFamily};
      line-height: 1.35;
      position: relative;
      width: 100%;
    }

    .document-render-surface {
      background: #ffffff;
      box-sizing: border-box;
      color: ${documentStyleTokens.colorText};
      font-family: ${documentStyleTokens.fontFamily};
      margin-left: auto;
      margin-right: auto;
      width: 210mm;
    }

    .document-preview-viewport {
      background: #f3f4f6;
      border: 1px solid ${documentStyleTokens.colorBorderMuted};
      border-radius: 6px;
      overflow: auto;
      padding: 16px;
      width: 100%;
    }

    .document-preview-paper {
      margin-left: auto;
      margin-right: auto;
      min-width: 210mm;
      width: 210mm;
    }

    .document-pdf-capture-surface {
      background: #ffffff;
      width: 210mm;
    }

    .document-header {
      align-items: flex-start;
      border-bottom: 1px solid ${documentStyleTokens.colorBorderMuted};
      display: flex;
      gap: ${documentStyleTokens.spacingLg};
      justify-content: space-between;
      padding-bottom: ${documentStyleTokens.spacingMd};
    }

    .document-header-brand {
      min-width: 0;
    }

    .document-header-meta {
      flex-shrink: 0;
      text-align: right;
    }

    .document-title {
      color: ${documentStyleTokens.colorText};
      font-size: ${documentStyleTokens.fontSizeTitle};
      font-weight: 800;
      line-height: 1.15;
      margin: 0;
    }

    .document-subtitle {
      color: ${documentStyleTokens.colorText};
      font-size: 16px;
      font-weight: 800;
      margin: ${documentStyleTokens.spacingXs} 0 0;
    }

    .document-caption {
      color: ${documentStyleTokens.colorMuted};
      font-size: 12px;
      margin: ${documentStyleTokens.spacingXs} 0 0;
    }

    .document-brand-code {
      color: #1d4ed8;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: .05em;
      margin: 0;
      text-transform: uppercase;
    }

    .document-stack-xs > * + * { margin-top: ${documentStyleTokens.spacingXs}; }
    .document-stack-sm > * + * { margin-top: ${documentStyleTokens.spacingSm}; }
    .document-stack-md > * + * { margin-top: ${documentStyleTokens.spacingMd}; }
    .document-stack-lg > * + * { margin-top: ${documentStyleTokens.spacingLg}; }

    .document-section {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .document-section-title {
      color: #374151;
      font-size: ${documentStyleTokens.fontSizeCaption};
      font-weight: 700;
      letter-spacing: .05em;
      margin: 0 0 ${documentStyleTokens.spacingSm};
      text-transform: uppercase;
    }

    .document-card {
      border: 1px solid ${documentStyleTokens.colorBorderMuted};
      border-radius: 4px;
      padding: ${documentStyleTokens.spacingMd};
    }

    .document-summary-grid {
      display: grid;
      gap: ${documentStyleTokens.spacingSm} ${documentStyleTokens.spacingLg};
      grid-template-columns: repeat(2, minmax(0, 1fr));
      width: 100%;
    }

    .document-field {
      align-items: baseline;
      border-bottom: 1px solid #f3f4f6;
      display: grid;
      gap: ${documentStyleTokens.spacingSm};
      grid-template-columns: minmax(8rem, 10rem) minmax(12rem, 1fr);
      padding-bottom: 6px;
    }

    .document-label {
      color: ${documentStyleTokens.colorMuted};
      font-size: ${documentStyleTokens.fontSizeCaption};
      font-weight: 700;
      letter-spacing: .035em;
      text-transform: uppercase;
    }

    .document-value {
      color: #030712;
      font-size: ${documentStyleTokens.fontSizeBody};
      font-weight: 700;
      overflow-wrap: anywhere;
    }

    .document-muted { color: ${documentStyleTokens.colorMuted}; }
    .document-bold { font-weight: 700; }
    .document-uppercase { text-transform: uppercase; }
    .document-paragraph {
      color: ${documentStyleTokens.colorText};
      font-size: ${documentStyleTokens.fontSizeBody};
      line-height: 1.6;
      margin: 0;
      white-space: pre-wrap;
    }
    .document-align-right { text-align: right; }
    .document-align-center { text-align: center; }
    .document-number-cell {
      font-variant-numeric: tabular-nums;
      text-align: right;
    }

    .document-table-wrap {
      border: 1px solid ${documentStyleTokens.colorBorder};
      border-radius: 3px;
      overflow: hidden;
      width: 100%;
    }

    .document-table {
      border-collapse: collapse;
      font-size: 12px;
      table-layout: fixed;
      width: 100%;
    }

    .document-table thead {
      background: ${documentStyleTokens.colorSurfaceMuted};
      display: table-header-group;
    }

    .document-table th {
      border-bottom: 1px solid ${documentStyleTokens.colorBorder};
      color: #374151;
      font-weight: 800;
      padding: ${documentStyleTokens.tablePaddingY} ${documentStyleTokens.tablePaddingX};
      text-align: left;
      text-transform: uppercase;
      vertical-align: top;
    }

    .document-table td {
      border-bottom: 1px solid ${documentStyleTokens.colorBorderMuted};
      color: ${documentStyleTokens.colorText};
      padding: ${documentStyleTokens.tablePaddingY} ${documentStyleTokens.tablePaddingX};
      vertical-align: top;
    }

    .document-table tbody tr:last-child td {
      border-bottom: 0;
    }

    .document-line-column { width: 64px; }
    .document-quantity-column { width: 96px; }

    .document-footer-layout {
      align-items: flex-end;
      display: flex;
      gap: ${documentStyleTokens.spacingLg};
      justify-content: space-between;
    }

    .document-footer {
      border-top: 1px solid ${documentStyleTokens.colorBorderMuted};
      color: ${documentStyleTokens.colorMuted};
      font-size: 11px;
      margin-top: 28px;
      padding-top: 14px;
    }

    .document-qr-placeholder {
      align-items: center;
      border: 1px dashed ${documentStyleTokens.colorBorder};
      border-radius: 4px;
      color: ${documentStyleTokens.colorMuted};
      display: flex;
      font-size: 11px;
      height: 90px;
      justify-content: center;
      text-align: center;
      width: 90px;
    }

    .document-signature {
      border-top: 1px solid #4b5563;
      color: #374151;
      font-size: 13px;
      font-weight: 700;
      min-height: 90px;
      padding-top: ${documentStyleTokens.spacingSm};
      text-align: center;
      min-width: 180px;
    }

    .document-page-number {
      color: ${documentStyleTokens.colorMuted};
      font-size: 11px;
    }

    .document-watermark {
      align-items: center;
      color: #e5e7eb;
      display: flex;
      font-size: 56px;
      font-weight: 800;
      inset: 0;
      justify-content: center;
      opacity: .3;
      pointer-events: none;
      position: absolute;
      text-transform: uppercase;
    }

    .document-watermark-text {
      transform: rotate(-45deg);
    }

    .document-page-break {
      break-before: page;
      page-break-before: always;
    }
  `;
}
