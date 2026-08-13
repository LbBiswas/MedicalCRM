import type { ReactNode } from 'react';

export interface DocumentDataTableColumn<TRow> {
  readonly id: string;
  readonly header: string;
  readonly cell: (row: TRow) => ReactNode;
  readonly align?: 'left' | 'right' | 'center';
}

interface DocumentDataTableProps<TRow> {
  readonly rows: readonly TRow[];
  readonly columns: readonly DocumentDataTableColumn<TRow>[];
  readonly getRowKey: (row: TRow, index: number) => string;
}

export function DocumentDataTable<TRow>({
  rows,
  columns,
  getRowKey,
}: DocumentDataTableProps<TRow>) {
  return (
    <div className="document-table-wrap">
      <table className="document-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.id} scope="col" className={alignmentClass(column.align)}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={getRowKey(row, index)}>
              {columns.map((column) => (
                <td key={column.id} className={alignmentClass(column.align)}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function alignmentClass(align: DocumentDataTableColumn<unknown>['align']): string | undefined {
  if (align === 'right') return 'document-number-cell';
  if (align === 'center') return 'document-align-center';
  return undefined;
}
