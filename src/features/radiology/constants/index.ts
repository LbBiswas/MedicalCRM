export const RADIOLOGY_ROUTES = {
  ORDERS: '/radiology/orders',
  DASHBOARD: '/radiology',
  CATEGORIES: '/radiology/service-categories',
  SERVICES: '/radiology/services',
  SERVICE_DETAILS: (serviceNumber: string) => `/radiology/services/${serviceNumber}`,
  ORDER_CREATE: '/radiology/orders/new',
  ORDER_DETAILS: (orderNumber: string) => `/radiology/orders/${orderNumber}`,
  PATIENT_HISTORY: (patientId: string) => `/patients/${patientId}/radiology-history`,
} as const;

export const RADIOLOGY_PERMISSIONS = {
  TESTS_READ: 'radiology.tests.read',
  TESTS_CREATE: 'radiology.tests.create',
  TESTS_UPDATE: 'radiology.tests.update',
  ORDERS_READ: 'radiology.orders.read',
  ORDERS_CREATE: 'radiology.orders.create',
  ORDERS_UPDATE_STATUS: 'radiology.orders.update_status',
  ORDERS_CANCEL: 'radiology.orders.cancel',
  RESULTS_READ: 'radiology.results.read',
  RESULTS_CREATE: 'radiology.results.create',
  RESULTS_UPDATE: 'radiology.results.update',
  RESULTS_APPROVE: 'radiology.results.approve',
  SERVICE_MASTER_READ: 'radiology.service-master.read',
  SERVICE_MASTER_CREATE: 'radiology.service-master.create',
  SERVICE_MASTER_UPDATE: 'radiology.service-master.update',
  SERVICE_MASTER_DEACTIVATE: 'radiology.service-master.deactivate',
  SERVICE_CATEGORY_MANAGE: 'radiology.service-category.manage',
} as const;

export const RADIOLOGY_STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Draft',
  ORDERED: 'Ordered',
  SCHEDULED: 'Scheduled',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  RESULT_PENDING: 'Result Pending',
  RESULT_APPROVED: 'Result Approved',
  CANCELLED: 'Cancelled',
  REJECTED: 'Rejected',
  REPEAT_REQUIRED: 'Repeat Required',
};
