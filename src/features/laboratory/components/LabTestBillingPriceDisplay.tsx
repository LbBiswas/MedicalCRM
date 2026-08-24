import { Badge, Skeleton } from '../../../components/shared';
import { useLabTestBillingMapping } from '../hooks';

function formatMoney(value: number | null | undefined, currencyCode = 'INR'): string {
  if (value === null || value === undefined) return '-';
  return new Intl.NumberFormat(undefined, { currency: currencyCode, style: 'currency' }).format(value);
}

export function LabTestBillingPriceDisplay({ testCode }: { readonly testCode: string }) {
  const query = useLabTestBillingMapping(testCode);
  const mapping = query.data;

  if (query.isLoading) return <Skeleton className="h-5 w-24" />;

  if (query.isError || !mapping || mapping.mappingState !== 'CONFIGURED') {
    return <Badge variant="warning">Not mapped</Badge>;
  }

  return (
    <div className="space-y-1">
      <div className="font-medium text-slate-900">
        {formatMoney(mapping.amount, mapping.currencyCode)}
      </div>
      <div className="text-xs text-slate-500">
        {mapping.billingServiceCode} {mapping.billingServiceVersion}
      </div>
    </div>
  );
}
