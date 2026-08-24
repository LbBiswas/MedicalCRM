export const LABORATORY_ROUTES = {
  LABORATORY_ROOT: '/laboratory',
  LAB_TESTS: '/laboratory/tests',
  LAB_TEST_CREATE: '/laboratory/tests/new',
  LAB_TEST_EDIT: (testCode: string) => `/laboratory/tests/${testCode}/edit`,
  LAB_ORDERS: '/laboratory/orders',
  LAB_ORDER_CREATE: '/laboratory/orders/new',
  LAB_ORDER_DETAILS: (id: string) => `/laboratory/orders/${id}`,
  LAB_RESULT_ENTRY: (orderItemId: string) => `/laboratory/order-items/${orderItemId}/result`,
  LAB_RESULT_VERIFY: (resultId: string) => `/laboratory/results/${resultId}/verify`,
  PATIENT_LAB_HISTORY: (patientId: string) => `/patients/${patientId}/lab-results`,
} as const;
