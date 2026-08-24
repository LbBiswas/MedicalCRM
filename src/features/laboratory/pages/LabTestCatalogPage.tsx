import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, ConfirmDialog, Pagination, Toast } from '../../../components/shared';
import { useAuth } from '../../../context/useAuth';
import { hasPermission } from '../../../utils/permissions';
import { LABORATORY_LIMITS, LABORATORY_ROUTES } from '../constants';
import { LabTestDetailsCard, LabTestFilters, LabTestTable } from '../components';
import { useActivateLabTest, useDeactivateLabTest, useLabTests } from '../hooks';
import { LABORATORY_PERMISSIONS } from '../permissions';
import type { LabTestResponseDto, SearchLabTestsDto } from '../types';
import { getErrorMessage } from '../utils';

type CatalogAction = 'activate' | 'deactivate';

interface PendingStatusChange {
  readonly action: CatalogAction;
  readonly labTest: LabTestResponseDto;
}

const initialFilters: SearchLabTestsDto = {
  page: 0,
  size: LABORATORY_LIMITS.DEFAULT_PAGE_SIZE,
  sortBy: 'createdAt',
  sortDirection: 'desc',
};

export default function LabTestCatalogPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [filters, setFilters] = useState<SearchLabTestsDto>(initialFilters);
  const [selectedLabTest, setSelectedLabTest] = useState<LabTestResponseDto | null>(null);
  const [pendingStatusChange, setPendingStatusChange] = useState<PendingStatusChange | null>(null);
  const [toast, setToast] = useState<{
    readonly title: string;
    readonly message?: string;
    readonly variant: 'success' | 'error';
  } | null>(null);

  const canCreate = hasPermission(user, LABORATORY_PERMISSIONS.LAB_TESTS_CREATE);
  const canUpdate = hasPermission(user, LABORATORY_PERMISSIONS.LAB_TESTS_UPDATE);
  const labTestsQuery = useLabTests(filters);
  const activateMutation = useActivateLabTest();
  const deactivateMutation = useDeactivateLabTest();
  const mutationLoading = activateMutation.isPending || deactivateMutation.isPending;

  const labTests = labTestsQuery.data?.content ?? [];
  const totalPages = labTestsQuery.data?.totalPages ?? 0;

  const confirmDescription = useMemo(() => {
    if (!pendingStatusChange) return undefined;
    const verb = pendingStatusChange.action === 'activate' ? 'activate' : 'deactivate';
    return `Are you sure you want to ${verb} ${pendingStatusChange.labTest.name}?`;
  }, [pendingStatusChange]);

  const handleStatusConfirm = () => {
    if (!pendingStatusChange) return;
    const mutation =
      pendingStatusChange.action === 'activate' ? activateMutation : deactivateMutation;
    mutation.mutate(
      { id: pendingStatusChange.labTest.id, expectedVersion: pendingStatusChange.labTest.version },
      {
        onSuccess: (updated) => {
          setSelectedLabTest(updated);
          setPendingStatusChange(null);
          setToast({ title: 'Lab test updated', variant: 'success' });
        },
        onError: (error) => {
          setToast({
            title: 'Unable to update lab test',
            message: getErrorMessage(error, 'Request failed'),
            variant: 'error',
          });
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Lab Test Catalog</h1>
          <p className="text-sm text-gray-500">Search and manage laboratory test definitions.</p>
        </div>
        {canCreate && (
          <Button onClick={() => navigate(LABORATORY_ROUTES.LAB_TEST_CREATE)}>
            Create Lab Test
          </Button>
        )}
      </div>

      {toast && (
        <Toast
          title={toast.title}
          message={toast.message}
          variant={toast.variant}
          onClose={() => setToast(null)}
        />
      )}

      <LabTestFilters
        filters={filters}
        loading={labTestsQuery.isFetching}
        onApply={setFilters}
        onReset={() => setFilters(initialFilters)}
      />

      <Card padding="none">
        <LabTestTable
          labTests={labTests}
          loading={labTestsQuery.isLoading}
          error={
            labTestsQuery.error
              ? getErrorMessage(labTestsQuery.error, 'Unable to load lab tests')
              : undefined
          }
          canUpdate={canUpdate}
          mutationLoading={mutationLoading}
          onRetry={() => void labTestsQuery.refetch()}
          onViewDetails={setSelectedLabTest}
          onEdit={(labTest) => navigate(LABORATORY_ROUTES.LAB_TEST_EDIT(labTest.testCode))}
          onActivate={(labTest) => setPendingStatusChange({ action: 'activate', labTest })}
          onDeactivate={(labTest) => setPendingStatusChange({ action: 'deactivate', labTest })}
        />
      </Card>

      <Pagination
        currentPage={filters.page + 1}
        totalPages={totalPages}
        disabled={labTestsQuery.isFetching}
        onPageChange={(page) => setFilters((current) => ({ ...current, page: page - 1 }))}
      />

      {selectedLabTest && <LabTestDetailsCard labTest={selectedLabTest} />}

      <ConfirmDialog
        open={Boolean(pendingStatusChange)}
        title={
          pendingStatusChange?.action === 'activate' ? 'Activate lab test' : 'Deactivate lab test'
        }
        description={confirmDescription}
        confirmText={pendingStatusChange?.action === 'activate' ? 'Activate' : 'Deactivate'}
        loading={mutationLoading}
        onCancel={() => setPendingStatusChange(null)}
        onConfirm={handleStatusConfirm}
      />
    </div>
  );
}
