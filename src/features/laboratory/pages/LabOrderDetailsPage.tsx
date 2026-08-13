import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, ErrorState, Skeleton, Toast } from '../../../components/shared';
import { useAuth } from '../../../context/useAuth';
import { LabReportDocumentActions, buildLabReportDocumentContext } from '../../clinical-documents';
import { hasPermission } from '../../../utils/permissions';
import { LAB_ORDER_STATUS, LABORATORY_ROUTES } from '../constants';
import {
  LabOrderCancelDialog,
  LabOrderDetailsCard,
  LabOrderItemDetailsCard,
  LabOrderItemStatusDialog,
} from '../components';
import {
  useCancelLabOrder,
  useLabOrderByNumber,
  useLabOrderItem,
  useUpdateLabOrderItemStatus,
} from '../hooks';
import { LABORATORY_PERMISSIONS } from '../permissions';
import type {
  LabOrderItemResponseDto,
  LabOrderResponseDto,
  UpdateLabOrderItemStatusDto,
} from '../types';
import { getErrorMessage } from '../utils';

export default function LabOrderDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const [pendingCancel, setPendingCancel] = useState<LabOrderResponseDto | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [pendingItemStatus, setPendingItemStatus] = useState<LabOrderItemResponseDto | null>(null);
  const [toast, setToast] = useState<{
    readonly title: string;
    readonly message?: string;
    readonly variant: 'success' | 'error';
  } | null>(null);

  const labOrderQuery = useLabOrderByNumber(id ?? '', Boolean(id));
  const selectedItemQuery = useLabOrderItem(selectedItemId ?? '', Boolean(selectedItemId));
  const activeItemStatusTarget =
    pendingItemStatus && selectedItemQuery.data?.id === pendingItemStatus.id
      ? selectedItemQuery.data
      : pendingItemStatus;
  const cancelMutation = useCancelLabOrder();
  const updateItemStatusMutation = useUpdateLabOrderItemStatus();
  const canCancel = hasPermission(user, LABORATORY_PERMISSIONS.LAB_ORDERS_CANCEL);
  const canUpdateItemStatus = hasPermission(user, LABORATORY_PERMISSIONS.LAB_ORDERS_UPDATE_STATUS);
  const canEnterResult = hasPermission(user, LABORATORY_PERMISSIONS.LAB_RESULTS_CREATE);
  const labOrder = labOrderQuery.data;
  const labReportDocumentContext = labOrder ? buildLabReportDocumentContext(labOrder) : null;
  const cancelVisible =
    canCancel &&
    labOrder?.status !== LAB_ORDER_STATUS.CANCELLED &&
    labOrder?.status !== LAB_ORDER_STATUS.COMPLETED;
  const cancelError =
    cancelMutation.error && pendingCancel
      ? getErrorMessage(cancelMutation.error, 'Unable to cancel lab order')
      : undefined;
  const itemStatusError =
    updateItemStatusMutation.error && pendingItemStatus
      ? getErrorMessage(updateItemStatusMutation.error, 'Unable to update lifecycle status')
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

  const handleItemStatusConfirm = (payload: UpdateLabOrderItemStatusDto) => {
    if (!pendingItemStatus) return;
    updateItemStatusMutation.mutate(
      {
        id: pendingItemStatus.id,
        payload,
      },
      {
        onSuccess: (updated) => {
          setPendingItemStatus(null);
          setSelectedItemId(updated.id);
          setToast({ title: 'Item status updated', variant: 'success' });
        },
        onError: (error) => {
          setToast({
            title: 'Unable to update item status',
            message: getErrorMessage(error, 'Request failed'),
            variant: 'error',
          });
        },
      }
    );
  };

  if (!id) {
    return (
      <ErrorState
        title="Lab order not found"
        message="The requested lab order route is invalid."
        retryLabel="Back to Lab Orders"
        onRetry={() => navigate(LABORATORY_ROUTES.LAB_ORDERS)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Lab Order Details</h1>
          <p className="text-sm text-gray-500">
            Review order summary, patient, doctor and ordered tests.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {labReportDocumentContext && (
            <LabReportDocumentActions context={labReportDocumentContext} />
          )}
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate(LABORATORY_ROUTES.LAB_ORDERS)}
          >
            Back
          </Button>
          {cancelVisible && labOrder && (
            <Button
              type="button"
              variant="danger"
              disabled={cancelMutation.isPending}
              onClick={() => setPendingCancel(labOrder)}
            >
              Cancel Order
            </Button>
          )}
        </div>
      </div>

      {toast && (
        <Toast
          title={toast.title}
          message={toast.message}
          variant={toast.variant}
          onClose={() => setToast(null)}
        />
      )}

      {labOrderQuery.isLoading && <Skeleton height="h-32" />}
      {labOrderQuery.error && (
        <ErrorState
          title="Lab order unavailable"
          message={getErrorMessage(labOrderQuery.error, 'Unable to load lab order')}
          onRetry={() => void labOrderQuery.refetch()}
        />
      )}
      {labOrder && (
        <LabOrderDetailsCard
          labOrder={labOrder}
          canUpdateItemStatus={canUpdateItemStatus}
          itemMutationLoading={updateItemStatusMutation.isPending}
          itemTableError={
            labOrderQuery.error
              ? getErrorMessage(labOrderQuery.error, 'Unable to load order items')
              : undefined
          }
          onRetryItems={() => void labOrderQuery.refetch()}
          onViewItem={(item) => setSelectedItemId(item.id)}
          onUpdateItemStatus={(item) => {
            setSelectedItemId(item.id);
            setPendingItemStatus(item);
          }}
        />
      )}

      {selectedItemQuery.isLoading && <Skeleton height="h-24" />}
      {selectedItemQuery.error && (
        <ErrorState
          title="Order item unavailable"
          message={getErrorMessage(selectedItemQuery.error, 'Unable to load order item')}
          onRetry={() => void selectedItemQuery.refetch()}
        />
      )}
      {selectedItemQuery.data && (
        <LabOrderItemDetailsCard
          item={selectedItemQuery.data}
          canEnterResult={canEnterResult}
          canUpdateStatus={canUpdateItemStatus}
          mutationLoading={updateItemStatusMutation.isPending}
          onEnterResult={(item) => navigate(LABORATORY_ROUTES.LAB_RESULT_ENTRY(item.id))}
          onUpdateStatus={setPendingItemStatus}
        />
      )}

      <LabOrderCancelDialog
        labOrder={pendingCancel}
        loading={cancelMutation.isPending}
        errorMessage={cancelError}
        onCancel={() => setPendingCancel(null)}
        onConfirm={handleCancelConfirm}
      />
      <LabOrderItemStatusDialog
        item={activeItemStatusTarget}
        loading={updateItemStatusMutation.isPending}
        errorMessage={itemStatusError}
        onCancel={() => setPendingItemStatus(null)}
        onConfirm={handleItemStatusConfirm}
      />
    </div>
  );
}
