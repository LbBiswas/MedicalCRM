import { useMemo } from 'react';
import { Card, DataTable, EmptyState, Skeleton } from '../../../components/shared';
import type { DataTableColumn } from '../../../components/shared/DataTable';
import type { LabOrderItemResponseDto } from '../types';
import { formatCurrency, formatLabDateTime } from '../utils';
import { LabOrderStatusBadge } from './LabOrderStatusBadge';

interface LabOrderItemsListProps {
  readonly items: readonly LabOrderItemResponseDto[];
  readonly loading?: boolean;
}

export function LabOrderItemsList({ items, loading = false }: LabOrderItemsListProps) {
  const columns = useMemo<readonly DataTableColumn<LabOrderItemResponseDto>[]>(
    () => [
      { id: 'lineNumber', header: '#', cell: (item) => item.lineNumber },
      { id: 'testCode', header: 'Test Code', cell: (item) => item.testCodeSnapshot },
      { id: 'testName', header: 'Test Name', cell: (item) => item.testNameSnapshot },
      { id: 'category', header: 'Category', cell: (item) => item.categorySnapshot },
      { id: 'price', header: 'Price', cell: (item) => formatCurrency(item.priceSnapshot) },
      {
        id: 'status',
        header: 'Status',
        cell: (item) => <LabOrderStatusBadge status={item.status} />,
      },
      {
        id: 'completedAt',
        header: 'Completed At',
        cell: (item) => formatLabDateTime(item.completedAt),
      },
    ],
    []
  );

  return (
    <Card padding="none" shadow>
      <DataTable
        aria-label="Lab order items"
        columns={columns}
        data={items}
        getRowKey={(item) => item.id}
        loading={loading}
        loadingContent={<Skeleton height="h-20" />}
        emptyContent={
          <EmptyState
            title="No tests attached"
            description="This order does not contain lab test items."
          />
        }
      />
    </Card>
  );
}
