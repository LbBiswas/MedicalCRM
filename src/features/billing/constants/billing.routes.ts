export const BILLING_ROUTES = {
  ROOT: '/billing',
  WORKSPACE: '/billing/workspace',
  PATIENT_ACCOUNTS: '/billing/patient-financial-accounts',
  PATIENT_ACCOUNT_DETAIL: (id: string) => `/billing/patient-financial-accounts/${id}`,
  CHARGE_SHEETS: '/billing/charge-sheets',
  CHARGE_SHEET_CREATE: '/billing/charge-sheets/new',
  CHARGE_SHEET_DETAIL: (id: string) => `/billing/charge-sheets/${id}`,
  CHARGE_SHEET_EDIT: (id: string) => `/billing/charge-sheets/${id}/edit`,
  SERVICES: '/billing/services',
  SERVICE_DETAIL: (serviceCode: string) => `/billing/services/${serviceCode}`,
  INVOICES: '/billing/invoices',
  INVOICE_DETAIL: (invoiceNumber: string) => `/billing/invoices/${invoiceNumber}`,
  PAYMENTS: '/billing/payments',
  PAYMENT_DETAIL: (id: string) => `/billing/payments/${id}`,
  ALLOCATIONS: '/billing/allocations',
  ALLOCATION_DETAIL: (id: string) => `/billing/allocations/${id}`,
  RECEIPTS: '/billing/receipts',
  RECEIPT_DETAIL: (id: string) => `/billing/receipts/${id}`,
  REFUNDS: '/billing/refunds',
  REFUND_DETAIL: (id: string) => `/billing/refunds/${id}`,
  LEDGER: '/billing/ledger',
  LEDGER_DETAIL: (id: string) => `/billing/ledger/${id}`,
  ADJUSTMENTS: '/billing/adjustments',
} as const;

export type BillingRouteValue = Exclude<
  (typeof BILLING_ROUTES)[keyof typeof BILLING_ROUTES],
  (id: string) => string
>;
