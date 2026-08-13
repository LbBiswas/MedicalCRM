import { useMemo } from 'react';
import { DataTable, EmptyState, ErrorState, Skeleton } from '../../../components/shared';
import type { DataTableColumn } from '../../../components/shared/DataTable';
import type { LabOrderItemResponseDto } from '../types';
import { formatLabDateTime } from '../utils';
import { LabTestCategoryChip } from './LabTestCategoryChip';
import { LabOrderItemActions } from './LabOrderItemActions';
import { LabOrderItemStatusBadge } from './LabOrderItemStatusBadge';

interface LabOrderItemsTableProps {
  readonly canUpdateStatus: boolean;
  readonly error?: string;
  readonly items: readonly LabOrderItemResponseDto[];
  readonly loading?: boolean;
  readonly mutationLoading?: boolean;
  readonly onRetry?: () => void;
  readonly onUpdateStatus: (item: LabOrderItemResponseDto) => void;
  readonly onView: (item: LabOrderItemResponseDto) => void;
}

export function LabOrderItemsTable({
  canUpdateStatus,
  error,
  items,
  loading = false,
  mutationLoading = false,
  onRetry,
  onUpdateStatus,
  onView,
}: LabOrderItemsTableProps) {
  const columns = useMemo<readonly DataTableColumn<LabOrderItemResponseDto>[]>(
    () => [
      { id: 'lineNumber', header: 'Item Number', cell: (item) => item.lineNumber },
      { id: 'labTest', header: 'Lab Test', cell: (item) => item.testNameSnapshot },
      { id: 'testCode', header: 'Test Code', cell: (item) => item.testCodeSnapshot },
      {
        id: 'category',
        header: 'Category',
        cell: (item) => <LabTestCategoryChip category={item.categorySnapshot} />,
      },
      {
        id: 'status',
        header: 'Current Status',
        cell: (item) => <LabOrderItemStatusBadge status={item.status} />,
      },
      {
        id: 'updatedAt',
        header: 'Last Updated',
        cell: (item) => formatLabDateTime(item.updatedAt),
      },
    ],
    []
  );

  return (
    <DataTable
      aria-label="Lab order item lifecycle"
      columns={columns}
      data={items}
      getRowKey={(item) => item.id}
      loading={loading}
      loadingContent={<Skeleton height="h-20" />}
      emptyContent={
        <EmptyState
          title="No order items found"
          description="This order does not contain lab test items."
        />
      }
      errorContent={
        error ? (
          <ErrorState title="Lab order items unavailable" message={error} onRetry={onRetry} />
        ) : undefined
      }
      rowActions={(item) => (
        <LabOrderItemActions
          item={item}
          canUpdateStatus={canUpdateStatus}
          mutationLoading={mutationLoading}
          onUpdateStatus={onUpdateStatus}
          onView={onView}
        />
      )}
      stickyHeader
    />
  );
}
