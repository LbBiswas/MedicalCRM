import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ErrorState, Skeleton, Toast } from '../../../components/shared';
import { useAuth } from '../../../context/useAuth';
import { hasPermission } from '../../../utils/permissions';
import { LABORATORY_ROUTES } from '../constants';
import {
  ResultVerificationConfirmationDialog,
  ResultVerificationForm,
  ResultVerificationHeader,
  ResultVerificationOrderSummaryCard,
  ResultVerificationPatientSummaryCard,
  ResultVerificationResultCard,
  ResultVerificationStatusCard,
  ResultVerificationTestInformationCard,
} from '../components';
import { useLabOrder, useLabOrderItem, useLabResult, useVerifyLabResult } from '../hooks';
import { LABORATORY_PERMISSIONS } from '../permissions';
import type { VerifyLabResultDto } from '../types';
import { getErrorMessage } from '../utils';

export default function ResultVerificationPage() {
  const navigate = useNavigate();
  const { resultId } = useParams();
  const { user } = useAuth();
  const [toast, setToast] = useState<{
    readonly title: string;
    readonly message?: string;
    readonly variant: 'success' | 'error';
  } | null>(null);
  const [pendingPayload, setPendingPayload] = useState<VerifyLabResultDto | null>(null);

  const canReadResult = hasPermission(user, LABORATORY_PERMISSIONS.LAB_RESULTS_READ);
  const canVerifyResult = hasPermission(user, LABORATORY_PERMISSIONS.LAB_RESULTS_VERIFY);
  const resultQuery = useLabResult(resultId ?? '', Boolean(resultId) && canReadResult);
  const result = resultQuery.data;
  const itemQuery = useLabOrderItem(result?.labOrderItemId ?? '', Boolean(result?.labOrderItemId));
  const item = itemQuery.data;
  const orderQuery = useLabOrder(item?.labOrderId ?? '', Boolean(item?.labOrderId));
  const labOrder = orderQuery.data;
  const verifyMutation = useVerifyLabResult();

  const goBack = () => {
    if (item?.labOrderId) {
      navigate(LABORATORY_ROUTES.LAB_ORDER_DETAILS(item.labOrderId));
      return;
    }
    navigate(LABORATORY_ROUTES.LAB_ORDERS);
  };

  const requestVerification = (payload: VerifyLabResultDto) => {
    setPendingPayload(payload);
  };

  const confirmVerification = () => {
    if (!resultId || !pendingPayload) return;
    verifyMutation.mutate(
      {
        id: resultId,
        payload: pendingPayload,
      },
      {
        onSuccess: (verifiedResult) => {
          setPendingPayload(null);
          setToast({ title: 'Result verified', variant: 'success' });
          navigate(LABORATORY_ROUTES.LAB_RESULT_VERIFY(verifiedResult.id));
        },
        onError: (error) => {
          setPendingPayload(null);
          setToast({
            title: 'Unable to verify result',
            message: getErrorMessage(error, 'Request failed'),
            variant: 'error',
          });
        },
      }
    );
  };

  if (!resultId) {
    return (
      <ErrorState
        title="Result not found"
        message="The requested result-verification route is invalid."
        onRetry={() => navigate(LABORATORY_ROUTES.LAB_ORDERS)}
      />
    );
  }

  if (!canReadResult || !canVerifyResult) {
    return (
      <ErrorState
        title="Access denied"
        message="You do not have permission to verify laboratory results."
        onRetry={() => navigate(LABORATORY_ROUTES.LAB_ORDERS)}
      />
    );
  }

  const contextLoading = resultQuery.isLoading || itemQuery.isLoading || orderQuery.isLoading;
  const contextError = resultQuery.error ?? itemQuery.error ?? orderQuery.error;

  return (
    <div className="space-y-6">
      <ResultVerificationHeader onBack={goBack} />
      {toast && (
        <Toast
          title={toast.title}
          message={toast.message}
          variant={toast.variant}
          onClose={() => setToast(null)}
        />
      )}

      {contextLoading && <Skeleton height="h-32" />}
      {contextError && (
        <ErrorState
          title="Result unavailable"
          message={getErrorMessage(contextError, 'Unable to load laboratory result')}
          onRetry={() => {
            if (resultQuery.error) void resultQuery.refetch();
            if (itemQuery.error) void itemQuery.refetch();
            if (orderQuery.error) void orderQuery.refetch();
          }}
        />
      )}

      {result && (
        <>
          <div className="grid gap-4 xl:grid-cols-3">
            <ResultVerificationPatientSummaryCard labOrder={labOrder} />
            <ResultVerificationOrderSummaryCard item={item} labOrder={labOrder} />
            {item && <ResultVerificationTestInformationCard item={item} />}
          </div>
          <ResultVerificationStatusCard result={result} />
          <ResultVerificationResultCard result={result} />
          <ResultVerificationForm
            result={result}
            loading={verifyMutation.isPending}
            errorMessage={
              verifyMutation.error
                ? getErrorMessage(verifyMutation.error, 'Unable to verify result')
                : undefined
            }
            onCancel={goBack}
            onSubmit={requestVerification}
          />
        </>
      )}

      <ResultVerificationConfirmationDialog
        open={Boolean(pendingPayload)}
        loading={verifyMutation.isPending}
        onCancel={() => setPendingPayload(null)}
        onConfirm={confirmVerification}
      />
    </div>
  );
}
