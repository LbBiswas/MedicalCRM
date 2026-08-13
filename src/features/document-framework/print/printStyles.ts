import { buildEnterpriseDocumentStyles } from '../styles/documentStyleSystem';

export function buildEnterprisePrintStyles(): string {
  return `
    ${buildEnterpriseDocumentStyles()}

    @page {
      size: A4 portrait;
      margin: 12mm;
    }

    html,
    body {
      background: #ffffff;
      color: #111827;
      font-family: Inter, Arial, sans-serif;
      margin: 0;
      min-height: 100%;
      padding: 0;
    }

    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    [data-enterprise-print-root] {
      background: #ffffff;
      min-height: 100vh;
      width: 100%;
    }

    [data-document-mode="print"] {
      box-shadow: none !important;
      margin: 0 auto;
      max-width: 186mm;
      min-height: 273mm;
      page-break-after: auto;
      padding: 0 !important;
      width: 100%;
    }

    header {
      break-after: avoid;
      page-break-after: avoid;
    }

    section {
      margin-top: 14px;
    }

    table {
      border-collapse: collapse;
      page-break-inside: auto;
      table-layout: fixed;
      width: 100%;
    }

    thead {
      display: table-header-group;
    }

    tfoot {
      display: table-footer-group;
    }

    tr,
    img,
    section {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    th,
    td {
      vertical-align: top;
    }

    .no-print,
    button,
    nav,
    aside,
    [role="navigation"],
    [aria-label*="document actions" i] {
      display: none !important;
    }
  `;
}
