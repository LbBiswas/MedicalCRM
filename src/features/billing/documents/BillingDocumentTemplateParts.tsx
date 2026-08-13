import {
  DocumentFooter,
  DocumentSection,
  PageNumber,
  QrPlaceholder,
  SignatureBlock,
} from '../../document-framework';
import { displayValue } from '../../document-framework/utils';

export function BillingRows({ rows }: { readonly rows: readonly Record<string, string>[] }) {
  return (
    <dl className="document-summary-grid">
      {rows.map((row) => (
        <div key={row.label} className="document-field">
          <dt className="document-label">{row.label}</dt>
          <dd className="document-value">{displayValue(row.value)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function BillingLines({ lines }: { readonly lines?: readonly Record<string, string>[] }) {
  if (!lines || lines.length === 0) {
    return null;
  }

  return (
    <DocumentSection title="Line Items">
      <div className="document-table-wrap">
        <table className="document-table">
          <thead>
            <tr>
              <th scope="col" className="document-line-column">
                Line
              </th>
              <th scope="col" className="document-quantity-column document-align-right">
                Quantity
              </th>
              <th scope="col" className="document-align-right">
                Line Amount
              </th>
              <th scope="col" className="document-align-right">
                Discount
              </th>
              <th scope="col" className="document-align-right">
                Tax
              </th>
            </tr>
          </thead>
          <tbody>
            {lines.map((row, index) => (
              <tr key={`${row.line}-${index}`}>
                <td className="document-bold">{displayValue(row.line)}</td>
                <td className="document-number-cell">{displayValue(row.quantity)}</td>
                <td className="document-number-cell">{displayValue(row.lineAmount)}</td>
                <td className="document-number-cell">{displayValue(row.discountAmount)}</td>
                <td className="document-number-cell">{displayValue(row.taxAmount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DocumentSection>
  );
}

export function BillingDocumentFooter() {
  return (
    <DocumentFooter>
      <div className="document-footer-layout">
        <QrPlaceholder />
        <SignatureBlock label="Authorized Signature" />
        <PageNumber current={1} />
      </div>
    </DocumentFooter>
  );
}
