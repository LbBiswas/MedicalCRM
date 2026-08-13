import { useMemo } from 'react';
import { Button, DataTable, ErrorState, Skeleton } from '../../../components/shared';
import type { DataTableColumn } from '../../../components/shared/DataTable';
import type { PatientLabHistoryResponseDto } from '../types';
import { formatLabDateTime, formatPersonName } from '../utils';
import { LabTestCategoryChip } from './LabTestCategoryChip';
import { PatientLabHistoryEmptyState } from './PatientLabHistoryEmptyState';
import { PatientLabHistoryResultSummary } from './PatientLabHistoryResultSummary';
import { PatientLabHistoryStatusBadge } from './PatientLabHistoryStatusBadge';

interface PatientLabHistoryTableProps {
  readonly error?: string;
  readonly history: readonly PatientLabHistoryResponseDto[];
  readonly loading?: boolean;
  readonly onRetry?: () => void;
  readonly onViewResult: (history: PatientLabHistoryResponseDto) => void;
}

export function PatientLabHistoryTable({
  error,
  history,
  loading = false,
  onRetry,
  onViewResult,
}: PatientLabHistoryTableProps) {
  const columns = useMemo<readonly DataTableColumn<PatientLabHistoryResponseDto>[]>(
    () => [
      { id: 'orderNumber', header: 'Order Number', cell: (record) => record.orderNumber },
      {
        id: 'test',
        header: 'Lab Test',
        cell: (record) => (
          <div>
            <p className="font-medium text-gray-900">{record.testName}</p>
            <p className="text-xs text-gray-500">{record.testCode}</p>
          </div>
        ),
      },
      {
        id: 'category',
        header: 'Category',
        cell: (record) => <LabTestCategoryChip category={record.category} />,
      },
      { id: 'doctor', header: 'Doctor', cell: (record) => formatPersonName(record.doctor) },
      {
        id: 'result',
        header: 'Result',
        cell: (record) => <PatientLabHistoryResultSummary history={record} />,
      },
      {
        id: 'flag',
        header: 'Flag',
        cell: (record) => <PatientLabHistoryStatusBadge abnormal={record.abnormalFlag} />,
      },
      {
        id: 'orderDate',
        header: 'Order Date',
        cell: (record) => formatLabDateTime(record.orderDate),
      },
      {
        id: 'verifiedAt',
        header: 'Verified At',
        cell: (record) => formatLabDateTime(record.verifiedAt),
      },
      {
        id: 'publishedAt',
        header: 'Published At',
        cell: (record) => formatLabDateTime(record.publishedAt),
      },
    ],
    []
  );

  return (
    <DataTable
      aria-label="Patient laboratory history"
      columns={columns}
      data={history}
      getRowKey={(record) => record.resultId}
      loading={loading}
      loadingContent={<Skeleton height="h-20" />}
      emptyContent={<PatientLabHistoryEmptyState />}
      errorContent={
        error ? (
          <ErrorState title="Laboratory history unavailable" message={error} onRetry={onRetry} />
        ) : undefined
      }
      rowActions={(record) => (
        <Button type="button" variant="secondary" size="sm" onClick={() => onViewResult(record)}>
          View Result
        </Button>
      )}
      stickyHeader
    />
  );
}
