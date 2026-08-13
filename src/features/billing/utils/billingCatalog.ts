import type { BillingApprovalStatus, BillingCatalogStatus } from '../types';

export function formatCatalogDate(value: string | null | undefined): string {
  if (!value) return 'Open ended';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export function formatCatalogCurrency(amount: number, currency = 'INR'): string {
  return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getCatalogStatusVariant(
  status: BillingCatalogStatus
): 'success' | 'warning' | 'default' | 'danger' {
  if (status === 'ACTIVE' || status === 'APPROVED') return 'success';
  if (status === 'DRAFT' || status === 'SUBMITTED') return 'warning';
  if (status === 'INACTIVE' || status === 'RETIRED') return 'danger';
  return 'default';
}

export function getApprovalStatusVariant(
  status: BillingApprovalStatus
): 'success' | 'warning' | 'default' | 'danger' {
  if (status === 'APPROVED') return 'success';
  if (status === 'DRAFT' || status === 'PENDING') return 'warning';
  if (status === 'REJECTED' || status === 'EXPIRED') return 'danger';
  return 'default';
}

export function toDateTimeLocalValue(value: Date): string {
  const offsetMs = value.getTimezoneOffset() * 60_000;
  return new Date(value.getTime() - offsetMs).toISOString().slice(0, 16);
}
