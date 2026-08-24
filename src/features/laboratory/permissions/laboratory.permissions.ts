export const LABORATORY_PERMISSIONS = {
  LAB_TESTS_READ: 'lab_tests.read',
  LAB_TESTS_CREATE: 'lab_tests.create',
  LAB_TESTS_UPDATE: 'lab_tests.update',
  LAB_TESTS_BILLING_MAPPING_READ: 'lab_tests.billing_mapping.read',
  LAB_TESTS_BILLING_MAPPING_UPDATE: 'lab_tests.billing_mapping.update',
  LAB_TESTS_BILLING_MAPPING_DEACTIVATE: 'lab_tests.billing_mapping.deactivate',
  LAB_ORDERS_READ: 'lab_orders.read',
  LAB_ORDERS_CREATE: 'lab_orders.create',
  LAB_ORDERS_UPDATE_STATUS: 'lab_orders.update_status',
  LAB_ORDERS_CANCEL: 'lab_orders.cancel',
  LAB_RESULTS_READ: 'lab_results.read',
  LAB_RESULTS_CREATE: 'lab_results.create',
  LAB_RESULTS_UPDATE: 'lab_results.update',
  LAB_RESULTS_VERIFY: 'lab_results.verify',
} as const;

export type LaboratoryPermission =
  (typeof LABORATORY_PERMISSIONS)[keyof typeof LABORATORY_PERMISSIONS];
