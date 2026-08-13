import { X } from 'lucide-react';
import { Badge, Button } from '../../../components/shared';
import type { BillingServiceVersionLookupDto } from '../types';
import { formatChargeSheetCurrency } from '../utils';

interface SelectedServiceSummaryProps {
  readonly disabled?: boolean;
  readonly onClear?: () => void;
  readonly service: BillingServiceVersionLookupDto;
}

export function SelectedServiceSummary({
  disabled = false,
  onClear,
  service,
}: SelectedServiceSummaryProps) {
  return (
    <div
      className="rounded-md border border-blue-200 bg-blue-50 p-3"
      aria-label="Selected billing service"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-900">{service.serviceName}</p>
          <p className="mt-1 text-xs text-gray-600">
            {service.serviceCode} · {service.category} · Version {service.versionNumber}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success">{service.approvalStatus}</Badge>
          <Badge variant="info">{service.status}</Badge>
        </div>
      </div>
      <dl className="mt-3 grid gap-2 text-xs text-gray-700 sm:grid-cols-3">
        <div>
          <dt className="font-medium text-gray-500">Price</dt>
          <dd>{formatChargeSheetCurrency(service.price)}</dd>
        </div>
        <div>
          <dt className="font-medium text-gray-500">Unit</dt>
          <dd>{service.unit}</dd>
        </div>
        <div>
          <dt className="font-medium text-gray-500">Effective</dt>
          <dd>
            {service.effectiveTo
              ? `${service.effectiveFrom} to ${service.effectiveTo}`
              : service.effectiveFrom}
          </dd>
        </div>
      </dl>
      {onClear && (
        <div className="mt-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClear}
            disabled={disabled}
            leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
          >
            Clear Service
          </Button>
        </div>
      )}
    </div>
  );
}
