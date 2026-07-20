import {
  DEFAULT_PRESCRIPTION_FILTERS,
  PRESCRIPTION_STATUS_LABELS,
} from '../constants/prescriptions';
import type { PrescriptionSearchParams, PrescriptionStatus } from '../types/api';

export const getPrescriptionStatusLabel = (status: PrescriptionStatus): string =>
  PRESCRIPTION_STATUS_LABELS[status];

export const getPrescriptionStatusColor = (status: PrescriptionStatus): string => {
  switch (status) {
    case 'DRAFT':
      return 'bg-gray-100 text-gray-800';
    case 'ACTIVE':
      return 'bg-green-100 text-green-800';
    case 'CANCELLED':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const buildPrescriptionSearchParams = (
  filters: PrescriptionSearchParams = {}
): PrescriptionSearchParams => ({
  ...DEFAULT_PRESCRIPTION_FILTERS,
  ...filters,
});

export const formatPrescriptionDate = (value: string): string =>
  new Date(value).toLocaleDateString();
