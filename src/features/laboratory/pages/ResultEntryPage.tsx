import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ErrorState, Skeleton, Toast } from '../../../components/shared';
import { useAuth } from '../../../context/useAuth';
import { hasPermission } from '../../../utils/permissions';
import { LABORATORY_ROUTES } from '../constants';
import {
  ResultEntryForm,
  ResultEntryHeader,
  ResultEntryOrderSummaryCard,
  ResultEntryPatientSummaryCard,
  ResultEntryTestInformationCard,
} from '../components';
import { useEnterLabResult, useLabOrderItem } from '../hooks';
import { LABORATORY_PERMISSIONS } from '../permissions';
import type { EnterLabResultDto } from '../types';
import { getErrorMessage } from '../utils';

export default function ResultEntryPage() {
  const navigate = useNavigate();
  const { orderItemId } = useParams();
  const { user } = useAuth();
  const [toast, setToast] = useState<{
    readonly title: string;
    readonly message?: string;
    readonly variant: 'success' | 'error';
  } | null>(null);

  const canCreateResult = hasPermission(user, LABORATORY_PERMISSIONS.LAB_RESULTS_CREATE);
  const itemQuery = useLabOrderItem(orderItemId ?? '', Boolean(orderItemId));
  const enterResultMutation = useEnterLabResult();
  const item = itemQuery.data;

  const goBack = () => {
    if (item?.labOrderId) {
      navigate(LABORATORY_ROUTES.LAB_ORDER_DETAILS(item.labOrderId));
      return;
    }
    navigate(LABORATORY_ROUTES.LAB_ORDERS);
  };

  const submit = (payload: EnterLabResultDto) => {
    if (!orderItemId) return;
    enterResultMutation.mutate(
      {
        orderItemId,
        payload,
      },
      {
        onSuccess: () => {
          setToast({ title: 'Result submitted', variant: 'success' });
          if (item?.labOrderId) {
            navigate(LABORATORY_ROUTES.LAB_ORDER_DETAILS(item.labOrderId));
          }
        },
        onError: (error) => {
          setToast({
            title: 'Unable to submit result',
            message: getErrorMessage(error, 'Request failed'),
            variant: 'error',
          });
        },
      }
    );
  };

  if (!orderItemId) {
    return (
      <ErrorState
        title="Order item not found"
        message="The requested result-entry route is invalid."
        onRetry={() => navigate(LABORATORY_ROUTES.LAB_ORDERS)}
      />
    );
  }

  if (!canCreateResult) {
    return (
      <ErrorState
        title="Access denied"
        message="You do not have permission to enter laboratory results."
        onRetry={goBack}
      />
    );
  }

  return (
    <div className="space-y-6">
      <ResultEntryHeader onBack={goBack} />
      {toast && (
        <Toast
          title={toast.title}
          message={toast.message}
          variant={toast.variant}
          onClose={() => setToast(null)}
        />
      )}

      {itemQuery.isLoading && <Skeleton height="h-32" />}
      {itemQuery.error && (
        <ErrorState
          title="Order item unavailable"
          message={getErrorMessage(itemQuery.error, 'Unable to load order item')}
          onRetry={() => void itemQuery.refetch()}
        />
      )}

      {item && (
        <>
          <div className="grid gap-4 xl:grid-cols-3">
            <ResultEntryPatientSummaryCard />
            <ResultEntryOrderSummaryCard item={item} />
            <ResultEntryTestInformationCard item={item} />
          </div>
          <ResultEntryForm
            loading={enterResultMutation.isPending}
            errorMessage={
              enterResultMutation.error
                ? getErrorMessage(enterResultMutation.error, 'Unable to submit result')
                : undefined
            }
            onCancel={goBack}
            onSubmit={submit}
          />
        </>
      )}
    </div>
  );
}
