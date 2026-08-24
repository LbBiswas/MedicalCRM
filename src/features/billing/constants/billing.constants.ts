export const BILLING_MODULE_KEY = 'billing';

export const BILLING_MODULE_NAME = 'Billing';

export const BILLING_MODULE_DESCRIPTION =
  'Billing module foundation for future patient financial account and revenue-cycle workflows.';

export const BILLING_PERMISSION_PREFIX = 'billing';

export const BILLING_PERMISSIONS = {
  READ: 'billing.pfa.read',
  DASHBOARD_READ: 'billing.pfa.read',
  PATIENT_ACCOUNTS_READ: 'billing.pfa.read',
  CHARGE_SHEETS_READ: 'billing.charge-sheet.read',
  CHARGE_SHEETS_CREATE: 'billing.charge-sheet.create',
  CHARGE_SHEETS_UPDATE: 'billing.charge-sheet.update',
  CHARGE_SHEETS_DELETE: 'billing.charge-sheet.delete',
  CHARGE_SHEETS_FINALIZE: 'billing.charge-sheet.finalize',
  SERVICES_READ: 'billing.service.read',
  SERVICES_CREATE: 'billing.service.create',
  SERVICES_UPDATE: 'billing.service.update',
  SERVICE_VERSIONS_SEARCH: 'billing.service-version.search',
  SERVICE_VERSIONS_READ: 'billing.service-version.read',
  SERVICE_VERSIONS_CREATE: 'billing.service-version.create',
  SERVICE_VERSIONS_UPDATE: 'billing.service-version.update',
  SERVICE_VERSIONS_SUBMIT: 'billing.service-version.submit',
  SERVICE_VERSIONS_APPROVE: 'billing.service-version.approve',
  SERVICE_VERSIONS_REJECT: 'billing.service-version.reject',
  SERVICE_VERSIONS_ACTIVATE: 'billing.service-version.activate',
  SERVICE_VERSIONS_DEACTIVATE: 'billing.service-version.deactivate',
  INVOICES_SEARCH: 'billing.invoice.search',
  INVOICES_READ: 'billing.invoice.read',
  INVOICES_CREATE: 'billing.invoice.create',
  INVOICES_CANCEL: 'billing.invoice.cancel',
  PAYMENTS_SEARCH: 'billing.payment.search',
  PAYMENTS_READ: 'billing.payment.read',
  PAYMENTS_CREATE: 'billing.payment.create',
  PAYMENTS_ALLOCATE: 'billing.payment.allocate',
  ALLOCATIONS_SEARCH: 'billing.payment.search',
  ALLOCATIONS_READ: 'billing.payment.read',
  ALLOCATIONS_CREATE: 'billing.payment.allocate',
  RECEIPTS_SEARCH: 'billing.receipt.search',
  RECEIPTS_READ: 'billing.receipt.read',
  RECEIPTS_CREATE: 'billing.receipt.create',
  RECEIPTS_REPRINT: 'billing.receipt.reprint',
  REFUNDS_SEARCH: 'billing.refund.search',
  REFUNDS_READ: 'billing.refund.read',
  REFUNDS_CREATE: 'billing.refund.create',
  LEDGER_READ: 'billing.payment.read',
  ADJUSTMENTS_READ: 'billing.adjustments.read',
} as const;

export const BILLING_FEATURE_KEYS = {
  ROOT: 'root',
  WORKSPACE: 'workspace',
  PATIENT_ACCOUNTS: 'patientAccounts',
  CHARGE_SHEETS: 'chargeSheets',
  SERVICES: 'services',
  SERVICES_RADIOLOGY: 'servicesRadiology',
  SERVICES_LABORATORY: 'servicesLaboratory',
  INVOICES: 'invoices',
  PAYMENTS: 'payments',
  ALLOCATIONS: 'allocations',
  RECEIPTS: 'receipts',
  REFUNDS: 'refunds',
  LEDGER: 'ledger',
  ADJUSTMENTS: 'adjustments',
} as const;
