import type { BadgeVariant } from '../../../components/shared/Badge/Badge.types';
import type { AllocationStatus } from '../types';

export function getAllocationStatusLabel(status: AllocationStatus | undefined): string {
  if (!status) return 'Applied';
  return status
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getAllocationStatusVariant(status: AllocationStatus | undefined): BadgeVariant {
  if (!status || status === 'APPLIED') return 'success';
  if (status === 'CANCELLED' || status === 'REVERSED') return 'danger';
  return 'info';
}
