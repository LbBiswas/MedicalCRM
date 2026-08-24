import { useMemo, useState } from 'react';
import { Badge } from '../../../components/shared';
import { useAuth } from '../../../context/useAuth';
import { normalizeApiError } from '../../../services/apiError';
import { hasPermission } from '../../../utils/permissions';
import { BillingServiceSearchDialog } from '../../billing/components/BillingServiceSearchDialog';
import type { BillingServiceVersionLookupDto } from '../../billing/types';
import {
  useDeactivateLabTestBillingMapping,
  useLabTestBillingMapping,
  useUpsertLabTestBillingMapping,
} from '../hooks';
import { LABORATORY_PERMISSIONS } from '../permissions';

interface LabTestBillingMappingPanelProps {
  readonly testCode: string;
}

interface MappingFormState {
  readonly selectedService: BillingServiceVersionLookupDto | null;
  readonly effectiveFrom: string;
  readonly effectiveTo: string;
  readonly status: 'ACTIVE' | 'INACTIVE';
}

function formatMoney(value: number | null | undefined, currencyCode = 'INR'): string {
  if (value === null || value === undefined) return '-';
  return new Intl.NumberFormat(undefined, { currency: currencyCode, style: 'currency' }).format(value);
}

function formatDate(value: string | null | undefined): string {
  if (!value) return '-';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

function buildInitialForm(
  mapping: ReturnType<typeof useLabTestBillingMapping>['data']
): MappingFormState {
  return {
    selectedService: null,
    effectiveFrom: mapping?.effectiveFrom ?? new Date().toISOString().slice(0, 10),
    effectiveTo: mapping?.effectiveTo ?? '',
    status: mapping?.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
  };
}

function ReadOnlyField({ label, value }: { readonly label: string; readonly value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm text-slate-900">{value || '-'}</dd>
    </div>
  );
}

export function LabTestBillingMappingPanel({ testCode }: LabTestBillingMappingPanelProps) {
  const { user } = useAuth();
  const canRead = hasPermission(user, LABORATORY_PERMISSIONS.LAB_TESTS_BILLING_MAPPING_READ);
  const canUpdate = hasPermission(user, LABORATORY_PERMISSIONS.LAB_TESTS_BILLING_MAPPING_UPDATE);
  const canDeactivate = hasPermission(
    user,
    LABORATORY_PERMISSIONS.LAB_TESTS_BILLING_MAPPING_DEACTIVATE
  );
  const query = useLabTestBillingMapping(testCode, canRead);
  const mapping = query.data;
  const [editing, setEditing] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [form, setForm] = useState<MappingFormState>(() => buildInitialForm(mapping));
  const [formError, setFormError] = useState<string | null>(null);
  const saveMutation = useUpsertLabTestBillingMapping();
  const deactivateMutation = useDeactivateLabTestBillingMapping();

  const selectedOrCurrentLabel = useMemo(() => {
    if (form.selectedService) {
      return `${form.selectedService.serviceCode} v${form.selectedService.versionNumber} - ${formatMoney(
        form.selectedService.price,
        'INR'
      )}`;
    }
    if (mapping?.mappingState === 'CONFIGURED') {
      return `${mapping.billingServiceCode} ${mapping.billingServiceVersion} - ${formatMoney(
        mapping.amount,
        mapping.currencyCode
      )}`;
    }
    return 'No billing service version selected';
  }, [form.selectedService, mapping]);

  if (!canRead) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Billing Configuration</h2>
        <p className="mt-2 text-sm text-slate-600">Restricted by laboratory billing permission.</p>
      </section>
    );
  }

  const beginEdit = () => {
    setForm(buildInitialForm(mapping));
    setFormError(null);
    setEditing(true);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selectedService = form.selectedService;
    if (!selectedService) {
      setFormError('Select an approved Billing Service Version.');
      return;
    }
    saveMutation.mutate(
      {
        testCode,
        payload: {
          billingServiceVersionId: selectedService.serviceVersionId,
          effectiveFrom: form.effectiveFrom,
          effectiveTo: form.effectiveTo || null,
          expectedVersion: mapping?.version && mapping.version > 0 ? mapping.version : undefined,
          status: form.status,
        },
      },
      {
        onError: (error) => setFormError(normalizeApiError(error).message),
        onSuccess: () => {
          setFormError(null);
          setEditing(false);
        },
      }
    );
  };

  const deactivate = () => {
    if (!mapping || mapping.version < 1) {
      setFormError('No active billing mapping is available to deactivate.');
      return;
    }
    deactivateMutation.mutate(
      { testCode, expectedVersion: mapping.version },
      {
        onError: (error) => setFormError(normalizeApiError(error).message),
        onSuccess: () => {
          setFormError(null);
          setEditing(false);
        },
      }
    );
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Billing Configuration</h2>
          <p className="mt-1 text-sm text-slate-600">
            Map this Lab Test to one approved Billing Service Version. Prices remain owned by Billing.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!editing && canUpdate && (
            <button
              type="button"
              onClick={beginEdit}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              {mapping?.mappingState === 'CONFIGURED' ? 'Update Billing' : 'Configure Billing'}
            </button>
          )}
          {!editing &&
            canDeactivate &&
            mapping?.mappingState === 'CONFIGURED' &&
            mapping.status === 'ACTIVE' && (
              <button
                type="button"
                onClick={deactivate}
                disabled={deactivateMutation.isPending}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Deactivate
              </button>
            )}
        </div>
      </div>

      {query.isLoading && <p className="mt-4 text-sm text-slate-600">Loading billing configuration...</p>}
      {query.isError && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          Unable to load billing configuration. {normalizeApiError(query.error).message}
        </div>
      )}

      {mapping && !editing && (
        <div className="mt-5 space-y-5">
          <div className="flex flex-wrap gap-2">
            <Badge>{mapping.mappingState}</Badge>
            <Badge>{mapping.resolutionStatus}</Badge>
            <Badge>{mapping.status}</Badge>
          </div>
          <dl className="grid gap-4 md:grid-cols-3">
            <ReadOnlyField label="Lab Test" value={`${mapping.labTestCode} - ${mapping.labTestName}`} />
            <ReadOnlyField
              label="Billing Service"
              value={
                mapping.billingServiceCode
                  ? `${mapping.billingServiceCode} - ${mapping.billingServiceName}`
                  : null
              }
            />
            <ReadOnlyField label="Billing Service Version" value={mapping.billingServiceVersion} />
            <ReadOnlyField label="Service Charge" value={formatMoney(mapping.amount, mapping.currencyCode)} />
            <ReadOnlyField label="Currency" value={mapping.currencyCode} />
            <ReadOnlyField label="Unit" value={mapping.unit} />
            <ReadOnlyField label="Effective From" value={formatDate(mapping.effectiveFrom)} />
            <ReadOnlyField label="Effective To" value={formatDate(mapping.effectiveTo)} />
            <ReadOnlyField label="Configuration Version" value={mapping.version || 'Not configured'} />
          </dl>
          {mapping.mappingState !== 'CONFIGURED' && (
            <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              Billing configuration is required before this lab test can create a governed financial charge.
            </div>
          )}
        </div>
      )}

      {editing && (
        <form className="mt-5 space-y-5" onSubmit={handleSubmit}>
          <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
            <label className="text-sm font-semibold text-slate-700">Billing Service Version</label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-900">{selectedOrCurrentLabel}</p>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="rounded-md border border-blue-300 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
              >
                Search Billing Service
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">Only approved active Billing Service Versions are selectable.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label htmlFor="lab-billing-effective-from" className="text-sm font-semibold text-slate-700">
                Effective From
              </label>
              <input
                id="lab-billing-effective-from"
                type="date"
                value={form.effectiveFrom}
                onChange={(event) => setForm({ ...form, effectiveFrom: event.target.value })}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="lab-billing-effective-to" className="text-sm font-semibold text-slate-700">
                Effective To
              </label>
              <input
                id="lab-billing-effective-to"
                type="date"
                value={form.effectiveTo}
                onChange={(event) => setForm({ ...form, effectiveTo: event.target.value })}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="lab-billing-status" className="text-sm font-semibold text-slate-700">Status</label>
              <select
                id="lab-billing-status"
                value={form.status}
                onChange={(event) =>
                  setForm({ ...form, status: event.target.value === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE' })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>

          {formError && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{formError}</div>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Save Mapping
            </button>
          </div>
        </form>
      )}

      {searchOpen && (
        <BillingServiceSearchDialog
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelect={(service) => setForm({ ...form, selectedService: service })}
        />
      )}
    </section>
  );
}
