import { PFA_STATUS_LABELS } from '../constants';
import type { PatientFinancialAccountDto, PfaStatus } from '../types';

export function formatPfaCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
    style: 'currency',
  }).format(value);
}

export function formatPfaDate(value: string | null): string {
  if (!value) return 'N/A';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'N/A';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}

export function getPfaStatusLabel(status: PfaStatus): string {
  return PFA_STATUS_LABELS[status];
}

export function getPfaPatientName(account: PatientFinancialAccountDto): string {
  if (!account.patient) return 'N/A';
  return `${account.patient.firstName} ${account.patient.lastName}`.trim() || 'N/A';
}
