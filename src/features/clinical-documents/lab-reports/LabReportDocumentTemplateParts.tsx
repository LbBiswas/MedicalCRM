import { displayValue } from '../../document-framework/utils';

export function LabReportRows({ rows }: { readonly rows: readonly Record<string, string>[] }) {
  return (
    <dl className="document-summary-grid">
      {rows.map((row) => (
        <div key={row.label} className="document-field">
          <dt className="document-label">{row.label}</dt>
          <dd className="document-value">{displayValue(row.value, 'Not Available')}</dd>
        </div>
      ))}
    </dl>
  );
}
