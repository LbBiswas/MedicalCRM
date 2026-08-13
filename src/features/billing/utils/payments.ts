import type { BadgeVariant } from '../../../components/shared/Badge/Badge.types';
import { formatCurrency } from '../../../utils/currency';
import { formatDateTime } from '../../../utils/date';
import type { PaymentMethod, PaymentStatus } from '../types';

export function formatPaymentCurrency(value: number, currencyCode = 'INR'): string {
  return `${formatCurrency(value)} ${currencyCode}`;
}

export function formatPaymentDate(value: string | null | undefined): string {
  return value ? formatDateTime(value) : 'N/A';
}

export function getPaymentStatusLabel(status: PaymentStatus): string {
  return status
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  return method
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getPaymentStatusVariant(status: PaymentStatus): BadgeVariant {
  if (status === 'COMPLETED') return 'success';
  if (status === 'FAILED' || status === 'CANCELLED') return 'danger';
  if (status === 'REFUNDED') return 'warning';
  return 'info';
}
