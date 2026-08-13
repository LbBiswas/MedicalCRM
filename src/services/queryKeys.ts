import type { PrescriptionSearchParams } from '../types/api';

export const createFeatureQueryKeys = <const TFeature extends string>(feature: TFeature) => ({
  all: [feature] as const,
  lists: () => [feature, 'list'] as const,
  list: (filters: Record<string, unknown> = {}) => [feature, 'list', filters] as const,
  details: () => [feature, 'detail'] as const,
  detail: (id: string) => [feature, 'detail', id] as const,
});

export const queryKeys = {
  features: {
    create: createFeatureQueryKeys,
  },
  common: {
    currentUser: ['auth', 'current-user'] as const,
    session: ['auth', 'session'] as const,
  },
  prescriptions: {
    all: ['prescriptions'] as const,
    lists: () => [...queryKeys.prescriptions.all, 'list'] as const,
    list: (filters: PrescriptionSearchParams = {}) =>
      [...queryKeys.prescriptions.lists(), filters] as const,
    search: (filters: PrescriptionSearchParams = {}) =>
      [...queryKeys.prescriptions.lists(), 'search', filters] as const,
    details: () => [...queryKeys.prescriptions.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.prescriptions.details(), id] as const,
    number: (prescriptionNumber: string) =>
      [...queryKeys.prescriptions.details(), 'number', prescriptionNumber] as const,
    patient: (patientId: string, filters: Omit<PrescriptionSearchParams, 'patientId'> = {}) =>
      [...queryKeys.prescriptions.all, 'patient', patientId, filters] as const,
  },
} as const;
