import { useMemo } from 'react';
import { DataTable, EmptyState, ErrorState, Skeleton } from '../../../components/shared';
import type { DataTableColumn } from '../../../components/shared/DataTable';
import type { LabOrderResponseDto } from '../types';
import { formatLabDateTime, formatPersonName } from '../utils';
import { LabOrderActions } from './LabOrderActions';
import { LabOrderPriorityBadge } from './LabOrderPriorityBadge';
import { LabOrderStatusBadge } from './LabOrderStatusBadge';

interface LabOrdersTableProps {
  readonly canCancel: boolean;
  readonly error?: string;
  readonly labOrders: readonly LabOrderResponseDto[];
  readonly loading?: boolean;
  readonly mutationLoading?: boolean;
  readonly onCancel: (labOrder: LabOrderResponseDto) => void;
  readonly onRetry?: () => void;
  readonly onView: (labOrder: LabOrderResponseDto) => void;
}

export function LabOrdersTable({
  canCancel,
  error,
  labOrders,
  loading = false,
  mutationLoading = false,
  onCancel,
  onRetry,
  onView,
}: LabOrdersTableProps) {
  const columns = useMemo<readonly DataTableColumn<LabOrderResponseDto>[]>(
    () => [
      { id: 'orderNumber', header: 'Order Number', cell: (labOrder) => labOrder.orderNumber },
      {
        id: 'patient',
        header: 'Patient',
        cell: (labOrder) =>
          labOrder.patient
            ? `${formatPersonName(labOrder.patient)} (${labOrder.patient.patientId})`
            : '-',
      },
      {
        id: 'doctor',
        header: 'Doctor',
        cell: (labOrder) => (labOrder.doctor ? formatPersonName(labOrder.doctor) : '-'),
      },
      {
        id: 'orderDate',
        header: 'Order Date',
        cell: (labOrder) => formatLabDateTime(labOrder.orderDate),
      },
      {
        id: 'priority',
        header: 'Priority',
        cell: (labOrder) => <LabOrderPriorityBadge priority={labOrder.priority} />,
      },
      {
        id: 'status',
        header: 'Status',
        cell: (labOrder) => <LabOrderStatusBadge status={labOrder.status} />,
      },
    ],
    []
  );

  return (
    <DataTable
      aria-label="Lab orders"
      columns={columns}
      data={labOrders}
      getRowKey={(labOrder) => labOrder.id}
      loading={loading}
      loadingContent={<Skeleton height="h-20" />}
      emptyContent={
        <EmptyState title="No lab orders found" description="Try adjusting the search filters." />
      }
      errorContent={
        error ? (
          <ErrorState title="Lab orders unavailable" message={error} onRetry={onRetry} />
        ) : undefined
      }
      rowActions={(labOrder) => (
        <LabOrderActions
          labOrder={labOrder}
          canCancel={canCancel}
          mutationLoading={mutationLoading}
          onCancel={onCancel}
          onView={onView}
        />
      )}
      stickyHeader
    />
  );
}
