import type { PrescriptionSearchParams, PrescriptionStatus } from '../types/api';

export const PRESCRIPTION_STATUS = {
  DRAFT: 'DRAFT',
  ACTIVE: 'ACTIVE',
  CANCELLED: 'CANCELLED',
} as const satisfies Record<string, PrescriptionStatus>;

export const PRESCRIPTION_STATUS_LABELS: Record<PrescriptionStatus, string> = {
  DRAFT: 'Draft',
  ACTIVE: 'Active',
  CANCELLED: 'Cancelled',
};

export const PRESCRIPTION_PERMISSIONS = {
  READ: 'prescriptions.read',
  CREATE: 'prescriptions.create',
  UPDATE: 'prescriptions.update',
  CANCEL: 'prescriptions.cancel',
} as const;

export const PRESCRIPTION_ROUTES = {
  LIST: '/prescriptions',
  NEW: '/prescriptions/new',
  DETAIL: '/prescriptions/:id',
  EDIT: '/prescriptions/:id/edit',
  PATIENT_HISTORY: '/patients/:patientId/prescriptions',
} as const;

export const PRESCRIPTION_DEFAULT_PAGE = 0;
export const PRESCRIPTION_DEFAULT_PAGE_SIZE = 20;

export const DEFAULT_PRESCRIPTION_FILTERS: Readonly<PrescriptionSearchParams> = {
  page: PRESCRIPTION_DEFAULT_PAGE,
  size: PRESCRIPTION_DEFAULT_PAGE_SIZE,
};
