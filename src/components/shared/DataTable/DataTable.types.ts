import type { ReactNode, TableHTMLAttributes } from 'react';

export interface DataTableColumn<TRow> {
  readonly id: string;
  readonly header: ReactNode;
  readonly cell: (row: TRow) => ReactNode;
  readonly className?: string;
}

export interface DataTableProps<TRow> extends Omit<
  TableHTMLAttributes<HTMLTableElement>,
  'children'
> {
  readonly columns: readonly DataTableColumn<TRow>[];
  readonly data: readonly TRow[];
  readonly getRowKey: (row: TRow, index: number) => string;
  readonly loading?: boolean;
  readonly loadingContent?: ReactNode;
  readonly emptyContent?: ReactNode;
  readonly errorContent?: ReactNode;
  readonly onRowClick?: (row: TRow) => void;
  readonly rowActions?: (row: TRow) => ReactNode;
  readonly stickyHeader?: boolean;
}
