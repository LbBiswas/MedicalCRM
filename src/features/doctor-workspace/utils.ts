import type { NormalizedApiError } from '../../types/apiFoundation';

export function getDoctorWorkspaceErrorMessage(error: unknown, fallback: string): string {
  const apiError = error as Partial<NormalizedApiError>;
  return typeof apiError?.message === 'string' && apiError.message ? apiError.message : fallback;
}

export function formatDate(value?: string | null): string {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatTime(value?: string | null): string {
  if (!value) return '-';
  return value.slice(0, 5);
}

export function normalizeStatus(value?: string | null): string {
  if (!value) return 'Unknown';
  return value
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

export function isCheckedIn(status?: string | null): boolean {
  return status?.toLowerCase() === 'checked_in';
}

