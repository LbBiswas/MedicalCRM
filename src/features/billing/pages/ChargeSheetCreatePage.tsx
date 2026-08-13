import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/shared';
import { useAuth } from '../../../context/useAuth';
import { normalizeApiError } from '../../../services/apiError';
import type { PatientDto } from '../../../types/api';
import { getCurrentHospitalId } from '../../../utils/hospitalManager';
import { ChargeSheetForm, PatientSearchDialog } from '../components';
import { BILLING_ROUTES, CHARGE_SHEET_SOURCE_MODULE } from '../constants';
import { useCreateChargeSheet } from '../hooks';
import type { ChargeSheetFormErrors, ChargeSheetFormState } from '../utils';
import {
  buildCreateChargeSheetPayload,
  createInitialChargeSheetFormState,
  hasChargeSheetFormErrors,
  validateChargeSheetForm,
} from '../utils';

export default function ChargeSheetCreatePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const mutation = useCreateChargeSheet();
  const [state, setState] = useState<ChargeSheetFormState>(
    createInitialChargeSheetFormState(CHARGE_SHEET_SOURCE_MODULE.MANUAL)
  );
  const [errors, setErrors] = useState<ChargeSheetFormErrors>({});
  const [selectedPatient, setSelectedPatient] = useState<PatientDto | null>(null);
  const [patientSearchOpen, setPatientSearchOpen] = useState(false);
  const hospitalId = getCurrentHospitalId() ?? '';

  const selectPatient = (patient: PatientDto) => {
    setSelectedPatient(patient);
    setState((current) => ({ ...current, patientId: patient.id }));
    setErrors((current) => ({ ...current, patientId: undefined }));
  };

  const clearPatient = () => {
    setSelectedPatient(null);
    setState((current) => ({ ...current, patientId: '' }));
  };

  const submit = () => {
    const nextErrors = validateChargeSheetForm(state, 'create');
    setErrors(nextErrors);
    if (hasChargeSheetFormErrors(nextErrors)) return;

    mutation.mutate(buildCreateChargeSheetPayload(state), {
      onSuccess: (chargeSheet) => navigate(BILLING_ROUTES.CHARGE_SHEET_DETAIL(chargeSheet.id)),
    });
  };

  const apiError = mutation.isError ? normalizeApiError(mutation.error).message : undefined;

  return (
    <section className="space-y-6" aria-labelledby="charge-sheet-create-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing / Charge Sheets</p>
          <h2 id="charge-sheet-create-title" className="mt-1 text-2xl font-bold text-gray-900">
            Create Charge Sheet
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-gray-600">
            Create a hospital-scoped charge sheet using the approved backend mutation contract.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
          onClick={() => navigate(BILLING_ROUTES.CHARGE_SHEETS)}
        >
          Back
        </Button>
      </div>

      <ChargeSheetForm
        errors={errors}
        mode="create"
        onCancel={() => navigate(BILLING_ROUTES.CHARGE_SHEETS)}
        onChange={setState}
        onOpenPatientSearch={() => setPatientSearchOpen(true)}
        onPatientClear={clearPatient}
        onSubmit={submit}
        selectedPatient={selectedPatient}
        user={user}
        saving={mutation.isPending}
        serverError={apiError}
        state={state}
      />

      {patientSearchOpen && (
        <PatientSearchDialog
          hospitalId={hospitalId}
          onClose={() => setPatientSearchOpen(false)}
          onSelect={selectPatient}
          open={patientSearchOpen}
        />
      )}

      <Link className="sr-only" to={BILLING_ROUTES.CHARGE_SHEETS}>
        Back to Charge Sheets
      </Link>
    </section>
  );
}
