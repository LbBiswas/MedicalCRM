import type { BadgeVariant } from '../../../components/shared/Badge/Badge.types';
import { formatCurrency } from '../../../utils/currency';
import { formatDateTime } from '../../../utils/date';
import type { ReceiptStatus } from '../types';

export function formatReceiptCurrency(value: number): string {
  return formatCurrency(value);
}

export function formatReceiptDate(value: string | null | undefined): string {
  return value ? formatDateTime(value) : 'N/A';
}

export function getReceiptStatusLabel(status: ReceiptStatus): string {
  return status
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getReceiptStatusVariant(status: ReceiptStatus): BadgeVariant {
  if (status === 'ISSUED') return 'success';
  if (status === 'REISSUED_COPY') return 'info';
  return 'danger';
}
