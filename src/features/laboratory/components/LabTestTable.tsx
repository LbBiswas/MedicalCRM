import { useMemo } from 'react';
import { DataTable, EmptyState, ErrorState, Skeleton } from '../../../components/shared';
import type { DataTableColumn } from '../../../components/shared/DataTable';
import type { LabTestResponseDto } from '../types';
import { LabTestActions } from './LabTestActions';
import { LabTestCategoryChip } from './LabTestCategoryChip';
import { LabDepartmentDisplay } from './LabDepartmentDisplay';
import { LabTestBillingPriceDisplay } from './LabTestBillingPriceDisplay';
import { LabTestStatusBadge } from './LabTestStatusBadge';

interface LabTestTableProps {
  readonly labTests: readonly LabTestResponseDto[];
  readonly loading?: boolean;
  readonly error?: string;
  readonly canUpdate: boolean;
  readonly mutationLoading?: boolean;
  readonly onEdit: (labTest: LabTestResponseDto) => void;
  readonly onActivate: (labTest: LabTestResponseDto) => void;
  readonly onDeactivate: (labTest: LabTestResponseDto) => void;
  readonly onViewDetails: (labTest: LabTestResponseDto) => void;
  readonly onRetry?: () => void;
}

export function LabTestTable({
  canUpdate,
  error,
  labTests,
  loading = false,
  mutationLoading = false,
  onActivate,
  onDeactivate,
  onEdit,
  onRetry,
  onViewDetails,
}: LabTestTableProps) {
  const columns = useMemo<readonly DataTableColumn<LabTestResponseDto>[]>(
    () => [
      { id: 'testCode', header: 'Test Code', cell: (labTest) => labTest.testCode },
      { id: 'name', header: 'Test Name', cell: (labTest) => labTest.name },
      {
        id: 'category',
        header: 'Category',
        cell: (labTest) => <LabTestCategoryChip category={labTest.categoryCode} />,
      },
      {
        id: 'department',
        header: 'Department',
        cell: (labTest) => <LabDepartmentDisplay departmentId={labTest.departmentId} />,
      },
      {
        id: 'billingPrice',
        header: 'Billing Price',
        cell: (labTest) => <LabTestBillingPriceDisplay testCode={labTest.testCode} />,
      },
      {
        id: 'status',
        header: 'Status',
        cell: (labTest) => <LabTestStatusBadge active={labTest.active} />,
      },
    ],
    []
  );

  return (
    <DataTable
      aria-label="Lab test catalog"
      columns={columns}
      data={labTests}
      getRowKey={(labTest) => labTest.id}
      loading={loading}
      loadingContent={<Skeleton height="h-20" />}
      emptyContent={
        <EmptyState title="No lab tests found" description="Try adjusting the search filters." />
      }
      errorContent={
        error ? (
          <ErrorState title="Lab tests unavailable" message={error} onRetry={onRetry} />
        ) : undefined
      }
      rowActions={(labTest) => (
        <LabTestActions
          labTest={labTest}
          canUpdate={canUpdate}
          mutationLoading={mutationLoading}
          onEdit={onEdit}
          onActivate={onActivate}
          onDeactivate={onDeactivate}
          onViewDetails={onViewDetails}
        />
      )}
      stickyHeader
    />
  );
}
