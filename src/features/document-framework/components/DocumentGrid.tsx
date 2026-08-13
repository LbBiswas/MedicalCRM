import type { ReactNode } from 'react';

interface DocumentGridProps {
  readonly children: ReactNode;
  readonly columns?: 1 | 2 | 3 | 4;
}

const columnClasses: Record<NonNullable<DocumentGridProps['columns']>, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-4',
};

export function DocumentGrid({ children, columns = 2 }: DocumentGridProps) {
  return <div className={`grid gap-3 ${columnClasses[columns]}`}>{children}</div>;
}
