import type { MouseEvent } from 'react';
import type { DataTableProps } from './DataTable.types';

export function DataTable<TRow>({
  className = '',
  columns,
  data,
  emptyContent,
  errorContent,
  getRowKey,
  loading = false,
  loadingContent,
  onRowClick,
  rowActions,
  stickyHeader = false,
  ...props
}: DataTableProps<TRow>) {
  const colSpan = columns.length + (rowActions ? 1 : 0);
  const handleRowClick = (row: TRow) => (event: MouseEvent<HTMLTableRowElement>) => {
    if (!onRowClick || event.defaultPrevented) {
      return;
    }
    onRowClick(row);
  };

  return (
    <div className="w-full overflow-x-auto">
      <table className={`min-w-full divide-y divide-gray-200 text-sm ${className}`} {...props}>
        <thead className={`${stickyHeader ? 'sticky top-0 z-10' : ''} bg-gray-50`}>
          <tr>
            {columns.map((column) => (
              <th
                key={column.id}
                scope="col"
                className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 ${column.className ?? ''}`}
              >
                {column.header}
              </th>
            ))}
            {rowActions && (
              <th
                scope="col"
                className="px-4 py-3 text-right text-xs font-semibold text-gray-600"
              />
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {loading && (
            <tr>
              <td colSpan={colSpan} className="px-4 py-8 text-center text-gray-600">
                {loadingContent ?? 'Loading...'}
              </td>
            </tr>
          )}
          {!loading && errorContent && (
            <tr>
              <td colSpan={colSpan} className="px-4 py-8">
                {errorContent}
              </td>
            </tr>
          )}
          {!loading && !errorContent && data.length === 0 && (
            <tr>
              <td colSpan={colSpan} className="px-4 py-8">
                {emptyContent ?? (
                  <span className="block text-center text-gray-500">No records found.</span>
                )}
              </td>
            </tr>
          )}
          {!loading &&
            !errorContent &&
            data.map((row, index) => (
              <tr
                key={getRowKey(row, index)}
                className={
                  onRowClick ? 'cursor-pointer hover:bg-gray-50 focus-within:bg-gray-50' : undefined
                }
                onClick={handleRowClick(row)}
              >
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={`px-4 py-3 text-gray-700 ${column.className ?? ''}`}
                  >
                    {column.cell(row)}
                  </td>
                ))}
                {rowActions && <td className="px-4 py-3 text-right">{rowActions(row)}</td>}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
