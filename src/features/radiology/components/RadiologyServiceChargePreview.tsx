import { useQuery } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import { usePermission } from '../../../hooks/usePermission';
import { formatCurrency } from '../../../utils/currency';
import { radiologyApi } from '../api/radiologyApi';

const PRICE_PERMISSION = 'billing.service-version.search';

type Tone = 'panel' | 'inline';

interface RadiologyServiceChargePreviewProps {
  readonly serviceNumber?: string | null;
  readonly asOf?: string;
  readonly tone?: Tone;
}

export function RadiologyServiceChargePreview({
  serviceNumber,
  asOf,
  tone = 'panel',
}: RadiologyServiceChargePreviewProps) {
  const canViewCharge = usePermission(PRICE_PERMISSION);
  const query = useQuery({
    queryKey: ['radiology-service-charge', serviceNumber, asOf],
    queryFn: () => radiologyApi.getServiceBillingMapping(serviceNumber ?? '', asOf),
    enabled: Boolean(serviceNumber && canViewCharge),
    staleTime: 30_000,
  });

  const wrapperClass =
    tone === 'inline'
      ? 'rounded-md border border-slate-200 bg-slate-50 p-3 text-sm'
      : 'rounded-md border border-blue-100 bg-blue-50 p-3 text-sm';

  if (!serviceNumber) {
    return (
      <section className={wrapperClass} aria-live="polite">
        <p className="text-xs font-semibold uppercase text-slate-500">Service Charge</p>
        <p className="mt-1 text-slate-700">
          Select a radiology service to resolve billing configuration.
        </p>
      </section>
    );
  }

  if (!canViewCharge) {
    return (
      <section className={wrapperClass} aria-live="polite">
        <div className="flex items-center gap-2 text-slate-700">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase">Service Charge</p>
        </div>
        <p className="mt-1 text-slate-700">Restricted by billing permission.</p>
      </section>
    );
  }

  if (query.isLoading || query.isFetching) {
    return (
      <section className={wrapperClass} aria-live="polite">
        <p className="text-xs font-semibold uppercase text-blue-700">Service Charge</p>
        <p className="mt-1 font-medium text-blue-950">Resolving...</p>
      </section>
    );
  }

  if (query.isError) {
    return (
      <section
        className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm"
        aria-live="polite"
      >
        <p className="text-xs font-semibold uppercase text-amber-700">Service Charge</p>
        <p className="mt-1 font-medium text-amber-950">Unable to resolve billing configuration</p>
      </section>
    );
  }

  const mapping = query.data;
  if (!mapping || mapping.resolutionStatus === 'PENDING_CONFIGURATION' || mapping.amount === null) {
    return (
      <section
        className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm"
        aria-live="polite"
      >
        <p className="text-xs font-semibold uppercase text-amber-700">Service Charge</p>
        <p className="mt-1 font-medium text-amber-950">Billing configuration required</p>
      </section>
    );
  }

  return (
    <section className={wrapperClass} aria-live="polite">
      <p className="text-xs font-semibold uppercase text-blue-700">Service Charge</p>
      <p className="mt-1 text-xl font-semibold text-blue-950">
        {formatCurrency(
          mapping.amount,
          mapping.currencyCode,
          mapping.currencyCode === 'INR' ? 'en-IN' : undefined
        )}
      </p>
      <p className="mt-1 text-xs text-blue-800">
        Read-only preview from {mapping.billingServiceCode} {mapping.billingServiceVersion}
      </p>
    </section>
  );
}
