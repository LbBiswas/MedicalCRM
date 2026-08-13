import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Pagination, Toast } from '../../../components/shared';
import { useAuth } from '../../../context/useAuth';
import { hasPermission } from '../../../utils/permissions';
import { LAB_ORDER_STATUS, LABORATORY_LIMITS, LABORATORY_ROUTES } from '../constants';
import { LabOrderCancelDialog, LabOrderFilters, LabOrdersTable } from '../components';
import { useCancelLabOrder, useLabOrders } from '../hooks';
import { LABORATORY_PERMISSIONS } from '../permissions';
import type { LabOrderResponseDto, SearchLabOrdersDto } from '../types';
import { getErrorMessage } from '../utils';

const initialFilters: SearchLabOrdersDto = {
  page: 0,
  size: LABORATORY_LIMITS.DEFAULT_PAGE_SIZE,
  sortBy: 'orderDate',
  sortDirection: 'desc',
};

export default function LabOrdersPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [filters, setFilters] = useState<SearchLabOrdersDto>(initialFilters);
  const [pendingCancel, setPendingCancel] = useState<LabOrderResponseDto | null>(null);
  const [toast, setToast] = useState<{
    readonly title: string;
    readonly message?: string;
    readonly variant: 'success' | 'error';
  } | null>(null);

  const canCreate = hasPermission(user, LABORATORY_PERMISSIONS.LAB_ORDERS_CREATE);
  const canCancel = hasPermission(user, LABORATORY_PERMISSIONS.LAB_ORDERS_CANCEL);
  const labOrdersQuery = useLabOrders(filters);
  const cancelMutation = useCancelLabOrder();

  const labOrders = labOrdersQuery.data?.content ?? [];
  const totalPages = labOrdersQuery.data?.totalPages ?? 0;

  const cancelError =
    cancelMutation.error && pendingCancel
      ? getErrorMessage(cancelMutation.error, 'Unable to cancel lab order')
      : undefined;

  const handleCancelConfirm = (cancellationReason: string) => {
    if (!pendingCancel) return;
    cancelMutation.mutate(
      {
        id: pendingCancel.id,
        payload: {
          cancellationReason,
          expectedVersion: pendingCancel.version,
        },
      },
      {
        onSuccess: () => {
          setPendingCancel(null);
          setToast({ title: 'Lab order cancelled', variant: 'success' });
        },
        onError: (error) => {
          setToast({
            title: 'Unable to cancel lab order',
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
          <h1 className="text-2xl font-bold text-gray-900">Lab Orders</h1>
          <p className="text-sm text-gray-500">Search, review and create laboratory orders.</p>
        </div>
        {canCreate && (
          <Button onClick={() => navigate(LABORATORY_ROUTES.LAB_ORDER_CREATE)}>
            Create Lab Order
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

      <LabOrderFilters
        filters={filters}
        loading={labOrdersQuery.isFetching}
        onApply={setFilters}
        onReset={() => setFilters(initialFilters)}
      />

      <Card padding="none">
        <LabOrdersTable
          labOrders={labOrders}
          loading={labOrdersQuery.isLoading}
          error={
            labOrdersQuery.error
              ? getErrorMessage(labOrdersQuery.error, 'Unable to load lab orders')
              : undefined
          }
          canCancel={canCancel}
          mutationLoading={cancelMutation.isPending}
          onRetry={() => void labOrdersQuery.refetch()}
          onView={(labOrder) => navigate(LABORATORY_ROUTES.LAB_ORDER_DETAILS(labOrder.orderNumber))}
          onCancel={(labOrder) => {
            if (labOrder.status !== LAB_ORDER_STATUS.CANCELLED) setPendingCancel(labOrder);
          }}
        />
      </Card>

      <Pagination
        currentPage={filters.page + 1}
        totalPages={totalPages}
        disabled={labOrdersQuery.isFetching}
        onPageChange={(page) => setFilters((current) => ({ ...current, page: page - 1 }))}
      />

      <LabOrderCancelDialog
        labOrder={pendingCancel}
        loading={cancelMutation.isPending}
        errorMessage={cancelError}
        onCancel={() => setPendingCancel(null)}
        onConfirm={handleCancelConfirm}
      />
    </div>
  );
}
