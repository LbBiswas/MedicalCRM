import type { PatientLabHistoryQueryDto, SearchLabOrdersDto, SearchLabTestsDto } from '../types';

export const laboratoryQueryKeys = {
  all: ['laboratory'] as const,
  catalog: {
    all: () => [...laboratoryQueryKeys.all, 'catalog'] as const,
    lists: () => [...laboratoryQueryKeys.catalog.all(), 'list'] as const,
    list: (filters: SearchLabTestsDto) =>
      [...laboratoryQueryKeys.catalog.lists(), filters] as const,
    details: () => [...laboratoryQueryKeys.catalog.all(), 'detail'] as const,
    detail: (id: string) => [...laboratoryQueryKeys.catalog.details(), id] as const,
    detailByCode: (testCode: string) =>
      [...laboratoryQueryKeys.catalog.details(), 'code', testCode] as const,
    billingMapping: (testCode: string) =>
      [...laboratoryQueryKeys.catalog.all(), 'billingMapping', testCode] as const,
  },
  orders: {
    all: () => [...laboratoryQueryKeys.all, 'orders'] as const,
    lists: () => [...laboratoryQueryKeys.orders.all(), 'list'] as const,
    list: (filters: SearchLabOrdersDto) =>
      [...laboratoryQueryKeys.orders.lists(), filters] as const,
    details: () => [...laboratoryQueryKeys.orders.all(), 'detail'] as const,
    detail: (id: string) => [...laboratoryQueryKeys.orders.details(), id] as const,
    detailByNumber: (orderNumber: string) =>
      [...laboratoryQueryKeys.orders.details(), 'number', orderNumber] as const,
  },
  orderItems: {
    all: () => [...laboratoryQueryKeys.all, 'orderItems'] as const,
    detail: (id: string) => [...laboratoryQueryKeys.orderItems.all(), 'detail', id] as const,
  },
  results: {
    all: () => [...laboratoryQueryKeys.all, 'results'] as const,
    detail: (id: string) => [...laboratoryQueryKeys.results.all(), 'detail', id] as const,
  },
  history: {
    all: () => [...laboratoryQueryKeys.all, 'history'] as const,
    patient: (patientId: string, filters: PatientLabHistoryQueryDto) =>
      [...laboratoryQueryKeys.history.all(), 'patient', patientId, filters] as const,
  },
} as const;
