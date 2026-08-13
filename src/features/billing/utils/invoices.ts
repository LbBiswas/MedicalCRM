import type { BadgeVariant } from '../../../components/shared/Badge/Badge.types';
import { INVOICE_STATUS } from '../constants';
import type { InvoiceLineResponseDto, InvoiceResponseDto, InvoiceStatus } from '../types';
import { formatChargeSheetCurrency, formatChargeSheetDate } from './chargeSheets';

export const formatInvoiceCurrency = formatChargeSheetCurrency;
export const formatInvoiceDate = formatChargeSheetDate;

export function getInvoicePatientName(invoice: InvoiceResponseDto): string {
  const patient = invoice.patient;
  if (!patient) return invoice.patientId;

  const fullName = `${patient.firstName} ${patient.lastName}`.trim();
  return fullName || patient.patientId;
}

export function getInvoiceStatusLabel(status: string): string {
  return status
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getInvoiceStatusVariant(status: InvoiceStatus): BadgeVariant {
  if (status === INVOICE_STATUS.PAID) return 'success';
  if (status === INVOICE_STATUS.CANCELLED) return 'danger';
  if (status === INVOICE_STATUS.PENDING || status === INVOICE_STATUS.DRAFT) return 'warning';
  if (status === INVOICE_STATUS.PARTIALLY_PAID || status === INVOICE_STATUS.PARTIALLY_REFUNDED)
    return 'info';
  return 'outline';
}

export function getInvoiceLineServiceName(line: InvoiceLineResponseDto): string {
  const snapshot = line.serviceSnapshot;
  if (
    typeof snapshot === 'object' &&
    snapshot !== null &&
    'serviceName' in snapshot &&
    typeof snapshot.serviceName === 'string'
  ) {
    return snapshot.serviceName;
  }

  return line.chargeId;
}

export function isInvoiceCancellable(status: InvoiceStatus): boolean {
  return status === INVOICE_STATUS.DRAFT || status === INVOICE_STATUS.PENDING;
}
