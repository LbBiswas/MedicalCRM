import type { BadgeVariant } from '../../../components/shared/Badge/Badge.types';
import { formatCurrency } from '../../../utils/currency';
import { formatDateTime } from '../../../utils/date';
import type { RefundStatus } from '../types';

export function formatRefundCurrency(value: number): string {
  return formatCurrency(value);
}

export function formatRefundDate(value: string | null | undefined): string {
  return value ? formatDateTime(value) : 'N/A';
}

export function getRefundStatusLabel(status: RefundStatus): string {
  return status
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getRefundStatusVariant(status: RefundStatus): BadgeVariant {
  if (status === 'COMPLETED') return 'success';
  if (status === 'APPROVED') return 'info';
  if (status === 'REJECTED' || status === 'FAILED') return 'danger';
  return 'warning';
}
