import { Button } from '../../../components/shared';
import type { BillingServiceVersionLookupDto } from '../types';
import { formatChargeSheetCurrency } from '../utils';

interface BillingServiceRowProps {
  readonly disabled?: boolean;
  readonly onSelect: (service: BillingServiceVersionLookupDto) => void;
  readonly service: BillingServiceVersionLookupDto;
}

export function BillingServiceRow({ disabled = false, onSelect, service }: BillingServiceRowProps) {
  return (
    <Button type="button" size="sm" onClick={() => onSelect(service)} disabled={disabled}>
      Select {service.serviceName} ({service.serviceCode},{' '}
      {formatChargeSheetCurrency(service.price)})
    </Button>
  );
}
