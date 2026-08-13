import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BillingServiceSearchDialog } from '../../billing/components/BillingServiceSearchDialog';
import type { BillingServiceVersionLookupDto } from '../../billing/types';
import { normalizeApiError } from '../../../services/apiError';
import { formatCurrency } from '../../../utils/currency';
import { radiologyApi } from '../api/radiologyApi';
import type { RadiologyBillingMappingResponseDto } from '../types';
import { validateRadiologyBillingMappingForm } from '../utils/billingMapping';

interface RadiologyBillingMappingPanelProps {
  readonly serviceNumber: string;
}

interface MappingFormState {
  readonly selectedService: BillingServiceVersionLookupDto | null;
  readonly effectiveFrom: string;
  readonly effectiveTo: string;
  readonly status: 'ACTIVE' | 'INACTIVE';
}

function formatMoney(value: number | null | undefined, currencyCode = 'INR') {
  if (value === null || value === undefined) return 'Not configured';
  return formatCurrency(value, currencyCode, currencyCode === 'INR' ? 'en-IN' : undefined);
}

function formatDate(value: string | null | undefined) {
  if (!value) return 'Not configured';
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(value));
}

function statusClasses(status: string) {
  if (status === 'ACTIVE' || status === 'RESOLVED' || status === 'CONFIGURED')
    return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
  if (status === 'INACTIVE') return 'bg-slate-100 text-slate-700 ring-slate-200';
  return 'bg-amber-50 text-amber-700 ring-amber-200';
}

function Badge({ children }: { readonly children: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${statusClasses(children)}`}
    >
      {children.replace(/_/g, ' ')}
    </span>
  );
}

function ReadOnlyField({
  label,
  value,
}: {
  readonly label: string;
  readonly value: string | number | null | undefined;
}) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm text-slate-900">{value || 'Not configured'}</dd>
    </div>
  );
}

function buildInitialForm(
  mapping: RadiologyBillingMappingResponseDto | undefined
): MappingFormState {
  return {
    selectedService: null,
    effectiveFrom: mapping?.effectiveFrom ?? new Date().toISOString().slice(0, 10),
    effectiveTo: mapping?.effectiveTo ?? '',
    status: mapping?.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
  };
}

export function RadiologyBillingMappingPanel({ serviceNumber }: RadiologyBillingMappingPanelProps) {
  const queryClient = useQueryClient();
  const queryKey = useMemo(
    () => ['radiology-service-billing-mapping', serviceNumber] as const,
    [serviceNumber]
  );
  const mappingQuery = useQuery({
    queryKey,
    queryFn: () => radiologyApi.getServiceBillingMapping(serviceNumber),
    enabled: Boolean(serviceNumber),
  });
  const mapping = mappingQuery.data;
  const [editing, setEditing] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [form, setForm] = useState<MappingFormState>(() => buildInitialForm(mapping));
  const [formError, setFormError] = useState<string | null>(null);

  const saveMutation = useMutation({
    mutationFn: () => {
      const selectedService = form.selectedService;
      const validationError = validateRadiologyBillingMappingForm({
        billingServiceVersionSelected: Boolean(selectedService),
        effectiveFrom: form.effectiveFrom,
        effectiveTo: form.effectiveTo,
      });
      if (validationError) throw new Error(validationError);
      if (!selectedService) throw new Error('Select an approved Billing Service Version.');
      return radiologyApi.upsertServiceBillingMapping(serviceNumber, {
        billingServiceVersionId: selectedService.serviceVersionId,
        effectiveFrom: form.effectiveFrom,
        effectiveTo: form.effectiveTo || null,
        expectedVersion: mapping?.version && mapping.version > 0 ? mapping.version : undefined,
        status: form.status,
      });
    },
    onError: (error) => setFormError(normalizeApiError(error).message),
    onSuccess: async () => {
      setFormError(null);
      setEditing(false);
      await queryClient.invalidateQueries({ queryKey });
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: () => {
      if (!mapping || mapping.version < 1)
        throw new Error('No active billing mapping is available to deactivate.');
      return radiologyApi.deactivateServiceBillingMapping(serviceNumber, {
        expectedVersion: mapping.version,
      });
    },
    onError: (error) => setFormError(normalizeApiError(error).message),
    onSuccess: async () => {
      setFormError(null);
      setEditing(false);
      await queryClient.invalidateQueries({ queryKey });
    },
  });

  const beginEdit = () => {
    setForm(buildInitialForm(mapping));
    setFormError(null);
    setEditing(true);
  };

  const selectedOrCurrentLabel = form.selectedService
    ? `${form.selectedService.serviceCode} v${form.selectedService.versionNumber} - ${formatMoney(form.selectedService.price, 'INR')}`
    : mapping?.mappingState === 'CONFIGURED'
      ? `${mapping.billingServiceCode} ${mapping.billingServiceVersion} - ${formatMoney(mapping.amount, mapping.currencyCode)}`
      : 'No billing service version selected';

  const currentPrice = form.selectedService
    ? formatMoney(form.selectedService.price, 'INR')
    : formatMoney(mapping?.amount, mapping?.currencyCode);

  return (
    <section
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
      aria-labelledby="radiology-billing-configuration-title"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            id="radiology-billing-configuration-title"
            className="text-lg font-semibold text-slate-900"
          >
            Billing Configuration
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Map this Radiology Service to one approved Billing Service Version. Prices remain owned
            by Billing.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!editing && (
            <button
              type="button"
              onClick={beginEdit}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              {mapping?.mappingState === 'CONFIGURED' ? 'Update Billing' : 'Configure Billing'}
            </button>
          )}
          {!editing && mapping?.mappingState === 'CONFIGURED' && mapping.status === 'ACTIVE' && (
            <button
              type="button"
              onClick={() => deactivateMutation.mutate()}
              disabled={deactivateMutation.isPending}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Deactivate
            </button>
          )}
        </div>
      </div>

      {mappingQuery.isLoading && (
        <p className="mt-4 text-sm text-slate-600">Loading billing configuration...</p>
      )}
      {mappingQuery.isError && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          Unable to load billing configuration. {normalizeApiError(mappingQuery.error).message}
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
            <ReadOnlyField label="Radiology Service" value={mapping.radiologyServiceNumber} />
            <ReadOnlyField
              label="Billing Service"
              value={
                mapping.billingServiceCode
                  ? `${mapping.billingServiceCode} - ${mapping.billingServiceName}`
                  : null
              }
            />
            <ReadOnlyField label="Billing Service Version" value={mapping.billingServiceVersion} />
            <ReadOnlyField
              label="Service Charge"
              value={formatMoney(mapping.amount, mapping.currencyCode)}
            />
            <ReadOnlyField label="Currency" value={mapping.currencyCode} />
            <ReadOnlyField label="Unit" value={mapping.unit} />
            <ReadOnlyField label="Effective From" value={formatDate(mapping.effectiveFrom)} />
            <ReadOnlyField label="Effective To" value={formatDate(mapping.effectiveTo)} />
            <ReadOnlyField
              label="Configuration Version"
              value={mapping.version || 'Not configured'}
            />
          </dl>
          {mapping.mappingState !== 'CONFIGURED' && (
            <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              Billing configuration is required before this service can resolve a charge for
              financial intake.
            </div>
          )}
        </div>
      )}

      {editing && (
        <form
          className="mt-5 space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            saveMutation.mutate();
          }}
        >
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
            <p className="mt-2 text-xs text-slate-500">
              Only approved active Billing Service Versions are selectable.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <label
                htmlFor="radiology-service-charge"
                className="text-sm font-semibold text-slate-700"
              >
                Service Charge
              </label>
              <input
                id="radiology-service-charge"
                value={currentPrice}
                readOnly
                className="mt-1 w-full rounded-md border border-slate-300 bg-slate-100 px-3 py-2 text-sm text-slate-700"
              />
            </div>
            <div>
              <label htmlFor="radiology-currency" className="text-sm font-semibold text-slate-700">
                Currency
              </label>
              <input
                id="radiology-currency"
                value={mapping?.currencyCode ?? 'INR'}
                readOnly
                className="mt-1 w-full rounded-md border border-slate-300 bg-slate-100 px-3 py-2 text-sm text-slate-700"
              />
            </div>
            <div>
              <label
                htmlFor="radiology-effective-from"
                className="text-sm font-semibold text-slate-700"
              >
                Effective From
              </label>
              <input
                id="radiology-effective-from"
                type="date"
                value={form.effectiveFrom}
                onChange={(event) =>
                  setForm((current) => ({ ...current, effectiveFrom: event.target.value }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="radiology-effective-to"
                className="text-sm font-semibold text-slate-700"
              >
                Effective To
              </label>
              <input
                id="radiology-effective-to"
                type="date"
                value={form.effectiveTo}
                onChange={(event) =>
                  setForm((current) => ({ ...current, effectiveTo: event.target.value }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="radiology-mapping-status"
              className="text-sm font-semibold text-slate-700"
            >
              Mapping Status
            </label>
            <select
              id="radiology-mapping-status"
              value={form.status}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  status: event.target.value as MappingFormState['status'],
                }))
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm md:w-64"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>

          <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
            Version creation and approval remain Billing-owned. Select the exact approved Billing
            Service Version instead of entering a manual price.
          </div>

          {formError && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {formError}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Save Billing Configuration
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setFormError(null);
              }}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <BillingServiceSearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={(service) => {
          setForm((current) => ({
            ...current,
            selectedService: service,
            effectiveFrom: service.effectiveFrom.slice(0, 10),
            effectiveTo: service.effectiveTo ? service.effectiveTo.slice(0, 10) : '',
            status: 'ACTIVE',
          }));
        }}
      />
    </section>
  );
}
