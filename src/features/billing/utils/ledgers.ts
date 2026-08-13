import { formatCurrency } from '../../../utils/currency';
import { formatDateTime } from '../../../utils/date';
import type { LedgerEventType, LedgerResponseDto } from '../types';

export function formatLedgerCurrency(value: number, currencyCode = 'INR'): string {
  return `${formatCurrency(value)} ${currencyCode}`;
}

export function formatLedgerDate(value: string | null | undefined): string {
  return value ? formatDateTime(value) : 'N/A';
}

export function getLedgerEventLabel(eventType: LedgerEventType): string {
  return eventType
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getLedgerEventTone(eventType: LedgerEventType): 'success' | 'info' | 'warning' {
  if (eventType === 'REFUND_PROCESSED') return 'warning';
  if (eventType === 'PAYMENT_CREATED' || eventType === 'RECEIPT_ISSUED') return 'success';
  return 'info';
}

export function getLedgerPrimaryReference(entry: LedgerResponseDto): string {
  if (entry.payment?.paymentNumber) return entry.payment.paymentNumber;
  if (entry.invoice?.invoiceNumber) return entry.invoice.invoiceNumber;
  if (entry.pfa?.pfaNumber) return entry.pfa.pfaNumber;
  return 'Business reference unavailable';
}

export function getLedgerEntryTitle(entry: LedgerResponseDto): string {
  return `${getLedgerEventLabel(entry.eventType)} - ${formatLedgerDate(entry.eventTimestamp)} - ${getLedgerPrimaryReference(entry)}`;
}
