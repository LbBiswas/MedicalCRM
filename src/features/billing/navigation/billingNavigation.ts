import type { LucideIcon } from 'lucide-react';
import {
  Banknote,
  CreditCard,
  FileMinus,
  FileText,
  ListChecks,
  LayoutDashboard,
  Receipt,
  ReceiptText,
  RotateCcw,
  ScrollText,
  WalletCards,
} from 'lucide-react';
import { BILLING_FEATURE_KEYS, BILLING_PERMISSIONS, BILLING_ROUTES } from '../constants';

export interface BillingNavigationItem {
  readonly id: string;
  readonly label: string;
  readonly path: string;
  readonly permission: string;
  readonly icon: LucideIcon;
  readonly enabled: boolean;
}

export const billingNavigationItems = [
  {
    id: BILLING_FEATURE_KEYS.ROOT,
    label: 'Billing',
    path: BILLING_ROUTES.ROOT,
    permission: BILLING_PERMISSIONS.READ,
    icon: WalletCards,
    enabled: true,
  },
  {
    id: BILLING_FEATURE_KEYS.WORKSPACE,
    label: 'Patient Financial Workspace',
    path: BILLING_ROUTES.WORKSPACE,
    permission: BILLING_PERMISSIONS.READ,
    icon: LayoutDashboard,
    enabled: true,
  },
  {
    id: BILLING_FEATURE_KEYS.PATIENT_ACCOUNTS,
    label: 'Patient Accounts',
    path: BILLING_ROUTES.PATIENT_ACCOUNTS,
    permission: BILLING_PERMISSIONS.PATIENT_ACCOUNTS_READ,
    icon: Banknote,
    enabled: true,
  },
  {
    id: BILLING_FEATURE_KEYS.CHARGE_SHEETS,
    label: 'Charge Sheets',
    path: BILLING_ROUTES.CHARGE_SHEETS,
    permission: BILLING_PERMISSIONS.CHARGE_SHEETS_READ,
    icon: FileText,
    enabled: true,
  },
  {
    id: BILLING_FEATURE_KEYS.SERVICES,
    label: 'Billing Services',
    path: BILLING_ROUTES.SERVICES,
    permission: BILLING_PERMISSIONS.SERVICES_READ,
    icon: ListChecks,
    enabled: true,
  },
  {
    id: BILLING_FEATURE_KEYS.SERVICES_RADIOLOGY,
    label: 'Radiology Services',
    path: BILLING_ROUTES.SERVICES_RADIOLOGY,
    permission: BILLING_PERMISSIONS.SERVICES_READ,
    icon: ListChecks,
    enabled: true,
  },
  {
    id: BILLING_FEATURE_KEYS.SERVICES_LABORATORY,
    label: 'Laboratory Services',
    path: BILLING_ROUTES.SERVICES_LABORATORY,
    permission: BILLING_PERMISSIONS.SERVICES_READ,
    icon: ListChecks,
    enabled: true,
  },
  {
    id: BILLING_FEATURE_KEYS.INVOICES,
    label: 'Invoices',
    path: BILLING_ROUTES.INVOICES,
    permission: BILLING_PERMISSIONS.INVOICES_SEARCH,
    icon: ReceiptText,
    enabled: true,
  },
  {
    id: BILLING_FEATURE_KEYS.PAYMENTS,
    label: 'Payments',
    path: BILLING_ROUTES.PAYMENTS,
    permission: BILLING_PERMISSIONS.PAYMENTS_SEARCH,
    icon: CreditCard,
    enabled: true,
  },
  {
    id: BILLING_FEATURE_KEYS.ALLOCATIONS,
    label: 'Allocations',
    path: BILLING_ROUTES.ALLOCATIONS,
    permission: BILLING_PERMISSIONS.ALLOCATIONS_SEARCH,
    icon: Banknote,
    enabled: true,
  },
  {
    id: BILLING_FEATURE_KEYS.RECEIPTS,
    label: 'Receipts',
    path: BILLING_ROUTES.RECEIPTS,
    permission: BILLING_PERMISSIONS.RECEIPTS_SEARCH,
    icon: Receipt,
    enabled: true,
  },
  {
    id: BILLING_FEATURE_KEYS.REFUNDS,
    label: 'Refunds',
    path: BILLING_ROUTES.REFUNDS,
    permission: BILLING_PERMISSIONS.REFUNDS_SEARCH,
    icon: RotateCcw,
    enabled: true,
  },
  {
    id: BILLING_FEATURE_KEYS.LEDGER,
    label: 'Financial Ledger',
    path: BILLING_ROUTES.LEDGER,
    permission: BILLING_PERMISSIONS.LEDGER_READ,
    icon: ScrollText,
    enabled: true,
  },
  {
    id: BILLING_FEATURE_KEYS.ADJUSTMENTS,
    label: 'Financial Adjustments',
    path: BILLING_ROUTES.ADJUSTMENTS,
    permission: BILLING_PERMISSIONS.ADJUSTMENTS_READ,
    icon: FileMinus,
    enabled: false,
  },
] as const satisfies readonly BillingNavigationItem[];
