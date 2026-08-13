import { Plus, Save, Search, Trash2, X } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  FormError,
  Input,
  Select,
} from '../../../components/shared';
import type { PatientDto } from '../../../types/api';
import { hasPermission } from '../../../utils/permissions';
import {
  BILLING_PERMISSIONS,
  CHARGE_SHEET_MAX_ITEMS,
  CHARGE_SHEET_SOURCE_MODULE,
} from '../constants';
import type { BillingServiceVersionLookupDto } from '../types';
import type { ChargeSheetFormErrors, ChargeSheetFormState } from '../utils';
import { createEmptyChargeSheetItem, formatChargeSheetSourceModule } from '../utils';
import { BillingServiceSearchDialog } from './BillingServiceSearchDialog';
import { PatientSummaryCard } from './PatientSummaryCard';
import { SelectedServiceSummary } from './SelectedServiceSummary';

const sourceModuleOptions = Object.values(CHARGE_SHEET_SOURCE_MODULE).map((sourceModule) => ({
  label: formatChargeSheetSourceModule(sourceModule),
  value: sourceModule,
}));

interface ChargeSheetFormProps {
  readonly errors: ChargeSheetFormErrors;
  readonly mode: 'create' | 'update';
  readonly onCancel: () => void;
  readonly onChange: (nextState: ChargeSheetFormState) => void;
  readonly onOpenPatientSearch?: () => void;
  readonly onPatientClear?: () => void;
  readonly onSubmit: () => void;
  readonly selectedPatient?: PatientDto | null;
  readonly user?: Parameters<typeof hasPermission>[0];
  readonly saving: boolean;
  readonly serverError?: string;
  readonly state: ChargeSheetFormState;
}

export function ChargeSheetForm({
  errors,
  mode,
  onCancel,
  onChange,
  onOpenPatientSearch,
  onPatientClear,
  onSubmit,
  selectedPatient,
  user,
  saving,
  serverError,
  state,
}: ChargeSheetFormProps) {
  const [serviceSearchIndex, setServiceSearchIndex] = useState<number | null>(null);
  const canSearchServices = hasPermission(user, BILLING_PERMISSIONS.SERVICE_VERSIONS_SEARCH);

  const updateField = <TKey extends keyof ChargeSheetFormState>(
    key: TKey,
    value: ChargeSheetFormState[TKey]
  ) => {
    onChange({ ...state, [key]: value });
  };

  const updateItem = (index: number, field: 'quantity' | 'sourceReference', value: string) => {
    onChange({
      ...state,
      items: state.items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    });
  };

  const selectService = (service: BillingServiceVersionLookupDto) => {
    if (serviceSearchIndex === null) return;
    onChange({
      ...state,
      items: state.items.map((item, itemIndex) =>
        itemIndex === serviceSearchIndex
          ? { ...item, selectedService: service, serviceVersionId: service.serviceVersionId }
          : item
      ),
    });
    setServiceSearchIndex(null);
  };

  const clearService = (index: number) => {
    onChange({
      ...state,
      items: state.items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, selectedService: null, serviceVersionId: '' } : item
      ),
    });
  };

  const removeItem = (index: number) => {
    if (state.items.length === 1) return;
    onChange({ ...state, items: state.items.filter((_, itemIndex) => itemIndex !== index) });
  };

  const addItem = () => {
    if (state.items.length >= CHARGE_SHEET_MAX_ITEMS) return;
    onChange({ ...state, items: [...state.items, createEmptyChargeSheetItem()] });
  };

  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };
  const validationMessages = [
    errors.patientId,
    errors.sourceModule,
    errors.sourceReference,
    errors.expectedVersion,
    errors.items,
  ].filter((message): message is string => Boolean(message));

  return (
    <form className="space-y-6" onSubmit={submitForm} noValidate aria-label="Charge sheet form">
      {validationMessages.length > 0 && (
        <div
          className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          role="alert"
        >
          <p className="font-medium">Please correct the highlighted fields.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {validationMessages.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}

      <Card padding="none" shadow>
        <CardHeader className="px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Charge Sheet Details</h3>
        </CardHeader>
        <CardBody className="grid gap-4 px-6 pb-6 md:grid-cols-2">
          {mode === 'create' && (
            <div className="space-y-2 md:col-span-2">
              <span className="block text-sm font-medium text-gray-700">
                Patient <span className="text-red-500">*</span>
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant={selectedPatient ? 'secondary' : 'outline'}
                  onClick={onOpenPatientSearch}
                  disabled={saving}
                  leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
                  aria-describedby={errors.patientId ? 'charge-sheet-patient-error' : undefined}
                >
                  {selectedPatient ? 'Change Patient' : 'Search Patient'}
                </Button>
                {selectedPatient && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={onPatientClear}
                    disabled={saving}
                    leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
                  >
                    Clear
                  </Button>
                )}
              </div>
              {errors.patientId && (
                <p
                  id="charge-sheet-patient-error"
                  className="mt-1 text-sm text-red-600"
                  role="alert"
                >
                  {errors.patientId}
                </p>
              )}
            </div>
          )}
          <Select
            id="charge-sheet-source-module"
            label="Source Module"
            value={state.sourceModule}
            onChange={(event) =>
              updateField(
                'sourceModule',
                event.target.value as ChargeSheetFormState['sourceModule']
              )
            }
            options={sourceModuleOptions}
            placeholder="Select source module"
            error={errors.sourceModule}
            required
          />
          <Input
            id="charge-sheet-source-reference"
            label="Source Reference"
            value={state.sourceReference}
            onChange={(event) => updateField('sourceReference', event.target.value)}
            error={errors.sourceReference}
            placeholder="Optional"
          />
          {mode === 'update' && (
            <Input
              id="charge-sheet-expected-version"
              label="Expected Version"
              value={state.expectedVersion}
              onChange={(event) => updateField('expectedVersion', event.target.value)}
              error={errors.expectedVersion}
              inputMode="numeric"
              required
            />
          )}
        </CardBody>
      </Card>

      {mode === 'create' && selectedPatient && <PatientSummaryCard patient={selectedPatient} />}

      <Card padding="none" shadow>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5">
          <div>
            <h3 className="text-base font-semibold text-gray-900">Charge Items</h3>
            <p className="mt-1 text-sm text-gray-500">
              Search and select approved billing services. Amounts are calculated by the backend.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={addItem}
            disabled={state.items.length >= CHARGE_SHEET_MAX_ITEMS}
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            Add Item
          </Button>
        </CardHeader>
        <CardBody className="space-y-4 px-6 pb-6">
          <FormError message={errors.items} />
          {state.items.map((item, index) => (
            <div
              key={`${index}-${item.serviceVersionId}`}
              className="grid gap-3 rounded-lg border border-gray-200 p-4 lg:grid-cols-[minmax(0,2fr)_minmax(120px,0.6fr)_minmax(0,1fr)_auto]"
            >
              <Input
                id={`charge-sheet-item-${index + 1}-service-version-id`}
                label={`Selected Service ${index + 1}`}
                value={item.serviceVersionId ? 'Service selected' : ''}
                readOnly
                required
                placeholder="No service selected"
              />
              <div className="space-y-2 lg:col-span-4">
                {item.selectedService ? (
                  <SelectedServiceSummary
                    service={item.selectedService}
                    disabled={saving}
                    onClear={() => clearService(index)}
                  />
                ) : (
                  <div className="rounded-md border border-dashed border-gray-300 p-3">
                    <p className="text-sm font-medium text-gray-700">
                      No billing service selected.
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      Search the approved service catalog to populate this charge item.
                    </p>
                  </div>
                )}
                <Button
                  type="button"
                  variant={item.selectedService ? 'secondary' : 'outline'}
                  onClick={() => setServiceSearchIndex(index)}
                  disabled={saving || !canSearchServices}
                  leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
                  aria-label={`${item.selectedService ? 'Change' : 'Search'} billing service for charge item ${
                    index + 1
                  }`}
                >
                  {item.selectedService ? 'Change Service' : 'Search Billing Service'}
                </Button>
                {!canSearchServices && (
                  <p className="text-sm text-red-600" role="alert">
                    You do not have permission to search billing services.
                  </p>
                )}
              </div>
              <Input
                id={`charge-sheet-item-${index + 1}-quantity`}
                label="Quantity"
                value={item.quantity}
                onChange={(event) => updateItem(index, 'quantity', event.target.value)}
                inputMode="decimal"
                required
              />
              <Input
                id={`charge-sheet-item-${index + 1}-source-reference`}
                label="Item Source Reference"
                value={item.sourceReference}
                onChange={(event) => updateItem(index, 'sourceReference', event.target.value)}
                placeholder="Optional"
              />
              <div className="flex items-end">
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => removeItem(index)}
                  disabled={state.items.length === 1}
                  aria-label={`Remove charge item ${index + 1}`}
                  leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </CardBody>
      </Card>

      {serverError && (
        <div
          className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          role="alert"
        >
          {serverError}
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button
          type="submit"
          loading={saving}
          leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
        >
          {mode === 'create' ? 'Create Charge Sheet' : 'Update Draft'}
        </Button>
      </div>
      {serviceSearchIndex !== null && (
        <BillingServiceSearchDialog
          open={serviceSearchIndex !== null}
          onClose={() => setServiceSearchIndex(null)}
          onSelect={selectService}
        />
      )}
    </form>
  );
}
