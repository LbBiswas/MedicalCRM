import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, EmptyState, ErrorState, Skeleton } from '../../../components/shared';
import { useAuth } from '../../../context/useAuth';
import { normalizeApiError } from '../../../services/apiError';
import { ChargeSheetForm } from '../components';
import { BILLING_ROUTES, CHARGE_SHEET_SOURCE_MODULE, CHARGE_SHEET_STATUS } from '../constants';
import { useChargeSheet, useUpdateChargeSheet } from '../hooks';
import type { ChargeSheetFormErrors, ChargeSheetFormState } from '../utils';
import {
  buildUpdateChargeSheetPayload,
  createInitialChargeSheetFormState,
  hasChargeSheetFormErrors,
  mapChargeSheetToFormState,
  validateChargeSheetForm,
} from '../utils';

export default function ChargeSheetEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const query = useChargeSheet(id);
  const mutation = useUpdateChargeSheet(id ?? '');
  const [state, setState] = useState<ChargeSheetFormState>(
    createInitialChargeSheetFormState(CHARGE_SHEET_SOURCE_MODULE.MANUAL)
  );
  const [errors, setErrors] = useState<ChargeSheetFormErrors>({});

  useEffect(() => {
    if (query.data) {
      setState(mapChargeSheetToFormState(query.data));
    }
  }, [query.data]);

  if (!id) {
    return (
      <EmptyState title="Charge sheet not found" description="No charge sheet was selected." />
    );
  }

  if (query.isLoading) {
    return (
      <section className="space-y-6" aria-labelledby="charge-sheet-edit-title">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </section>
    );
  }

  if (query.isError) {
    return (
      <ErrorState
        title="Unable to load charge sheet"
        description={query.error instanceof Error ? query.error.message : 'The request failed.'}
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (!query.data) {
    return (
      <EmptyState
        title="Charge sheet not found"
        description="The requested charge sheet was not found."
      />
    );
  }

  if (query.data.status !== CHARGE_SHEET_STATUS.DRAFT) {
    return (
      <EmptyState
        title="Draft edit unavailable"
        description="Only draft charge sheets can be updated."
      />
    );
  }

  const submit = () => {
    const nextErrors = validateChargeSheetForm(state, 'update');
    setErrors(nextErrors);
    if (hasChargeSheetFormErrors(nextErrors)) return;

    mutation.mutate(buildUpdateChargeSheetPayload(state), {
      onSuccess: (chargeSheet) => navigate(BILLING_ROUTES.CHARGE_SHEET_DETAIL(chargeSheet.id)),
    });
  };

  const apiError = mutation.isError ? normalizeApiError(mutation.error).message : undefined;

  return (
    <section className="space-y-6" aria-labelledby="charge-sheet-edit-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing / Charge Sheets</p>
          <h2 id="charge-sheet-edit-title" className="mt-1 text-2xl font-bold text-gray-900">
            Edit Draft Charge Sheet
          </h2>
          <p className="mt-2 text-sm text-gray-600">{query.data.chargeSheetNumber}</p>
        </div>
        <Button
          type="button"
          variant="secondary"
          leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
          onClick={() => navigate(BILLING_ROUTES.CHARGE_SHEET_DETAIL(id))}
        >
          Back
        </Button>
      </div>

      <ChargeSheetForm
        errors={errors}
        mode="update"
        onCancel={() => navigate(BILLING_ROUTES.CHARGE_SHEET_DETAIL(id))}
        onChange={setState}
        onSubmit={submit}
        user={user}
        saving={mutation.isPending}
        serverError={apiError}
        state={state}
      />
    </section>
  );
}
