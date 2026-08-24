import {
  BILLING_FEATURE_KEYS,
  BILLING_MODULE_DESCRIPTION,
  BILLING_MODULE_KEY,
  BILLING_MODULE_NAME,
  BILLING_PERMISSIONS,
} from '../constants';
import type { BillingModuleConfig } from '../types';

export const billingModuleConfig = {
  key: BILLING_MODULE_KEY,
  name: BILLING_MODULE_NAME,
  description: BILLING_MODULE_DESCRIPTION,
  requiredPermission: BILLING_PERMISSIONS.READ,
  features: [
    {
      key: BILLING_FEATURE_KEYS.ROOT,
      label: BILLING_MODULE_NAME,
      requiredPermission: BILLING_PERMISSIONS.READ,
      enabled: true,
    },
    {
      key: BILLING_FEATURE_KEYS.WORKSPACE,
      label: 'Patient Financial Workspace',
      requiredPermission: BILLING_PERMISSIONS.READ,
      enabled: true,
    },
    {
      key: BILLING_FEATURE_KEYS.PATIENT_ACCOUNTS,
      label: 'Patient Accounts',
      requiredPermission: BILLING_PERMISSIONS.PATIENT_ACCOUNTS_READ,
      enabled: true,
    },
    {
      key: BILLING_FEATURE_KEYS.CHARGE_SHEETS,
      label: 'Charge Sheets',
      requiredPermission: BILLING_PERMISSIONS.CHARGE_SHEETS_READ,
      enabled: true,
    },
    {
      key: BILLING_FEATURE_KEYS.SERVICES,
      label: 'Billing Services',
      requiredPermission: BILLING_PERMISSIONS.SERVICES_READ,
      enabled: true,
    },
    {
      key: BILLING_FEATURE_KEYS.SERVICES_RADIOLOGY,
      label: 'Radiology Services',
      requiredPermission: BILLING_PERMISSIONS.SERVICES_READ,
      enabled: true,
    },
    {
      key: BILLING_FEATURE_KEYS.SERVICES_LABORATORY,
      label: 'Laboratory Services',
      requiredPermission: BILLING_PERMISSIONS.SERVICES_READ,
      enabled: true,
    },
    {
      key: BILLING_FEATURE_KEYS.INVOICES,
      label: 'Invoices',
      requiredPermission: BILLING_PERMISSIONS.INVOICES_SEARCH,
      enabled: true,
    },
    {
      key: BILLING_FEATURE_KEYS.PAYMENTS,
      label: 'Payments',
      requiredPermission: BILLING_PERMISSIONS.PAYMENTS_SEARCH,
      enabled: true,
    },
    {
      key: BILLING_FEATURE_KEYS.ALLOCATIONS,
      label: 'Allocations',
      requiredPermission: BILLING_PERMISSIONS.ALLOCATIONS_SEARCH,
      enabled: true,
    },
    {
      key: BILLING_FEATURE_KEYS.RECEIPTS,
      label: 'Receipts',
      requiredPermission: BILLING_PERMISSIONS.RECEIPTS_SEARCH,
      enabled: true,
    },
    {
      key: BILLING_FEATURE_KEYS.REFUNDS,
      label: 'Refunds',
      requiredPermission: BILLING_PERMISSIONS.REFUNDS_SEARCH,
      enabled: true,
    },
    {
      key: BILLING_FEATURE_KEYS.LEDGER,
      label: 'Financial Ledger',
      requiredPermission: BILLING_PERMISSIONS.LEDGER_READ,
      enabled: true,
    },
    {
      key: BILLING_FEATURE_KEYS.ADJUSTMENTS,
      label: 'Adjustments',
      requiredPermission: BILLING_PERMISSIONS.ADJUSTMENTS_READ,
      enabled: false,
    },
  ],
} as const satisfies BillingModuleConfig;
