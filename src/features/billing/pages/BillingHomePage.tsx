import type { FormEvent } from 'react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  Banknote,
  BarChart3,
  CreditCard,
  FileText,
  ListChecks,
  Printer,
  Receipt,
  ReceiptText,
  RotateCcw,
  Stethoscope,
  TestTube,
  Search,
  WalletCards,
} from 'lucide-react';
import { Badge, Button, Card, CardBody, Input } from '../../../components/shared';
import { useAnyPermission, usePermission } from '../../../hooks/usePermission';
import { BILLING_MODULE_NAME, BILLING_PERMISSIONS, BILLING_ROUTES } from '../constants';
import { useBillingServicePendingApprovalSummary } from '../hooks';

interface WorkspaceAction {
  readonly title: string;
  readonly description: string;
  readonly to: string;
  readonly icon: LucideIcon;
  readonly permission: string;
  readonly primary?: boolean;
}

interface WorkspaceShortcut {
  readonly title: string;
  readonly description: string;
  readonly to: string;
  readonly icon: LucideIcon;
  readonly permission: string;
  readonly pendingApprovalCount?: number;
}

interface DisabledWorkspaceItem {
  readonly title: string;
  readonly description: string;
  readonly icon: LucideIcon;
}

const quickActions: readonly WorkspaceAction[] = [
  {
    title: 'New Invoice',
    description: 'Create or review charge-sheet invoices for a selected patient.',
    to: BILLING_ROUTES.CHARGE_SHEETS,
    icon: ReceiptText,
    permission: BILLING_PERMISSIONS.INVOICES_CREATE,
    primary: true,
  },
  {
    title: 'Receive Payment',
    description: 'Collect payment against an approved PFA or invoice.',
    to: BILLING_ROUTES.PAYMENTS,
    icon: CreditCard,
    permission: BILLING_PERMISSIONS.PAYMENTS_CREATE,
    primary: true,
  },
  {
    title: 'Issue Refund',
    description: 'Open refund processing for eligible completed payments.',
    to: BILLING_ROUTES.REFUNDS,
    icon: RotateCcw,
    permission: BILLING_PERMISSIONS.REFUNDS_CREATE,
  },
  {
    title: 'Generate Final Bill',
    description: 'Open invoices and use the final bill document action.',
    to: BILLING_ROUTES.INVOICES,
    icon: FileText,
    permission: BILLING_PERMISSIONS.INVOICES_READ,
  },
  {
    title: 'Print Last Document',
    description: 'Open invoices or receipts to print the latest available document.',
    to: BILLING_ROUTES.INVOICES,
    icon: Printer,
    permission: BILLING_PERMISSIONS.INVOICES_READ,
  },
  {
    title: 'Download Last PDF',
    description: 'Open document details and download the approved PDF.',
    to: BILLING_ROUTES.RECEIPTS,
    icon: Receipt,
    permission: BILLING_PERMISSIONS.RECEIPTS_READ,
  },
];

const todayWork: readonly WorkspaceShortcut[] = [
  {
    title: 'Patient Financial Accounts',
    description: 'Find the patient account before starting billing work.',
    to: BILLING_ROUTES.PATIENT_ACCOUNTS,
    icon: WalletCards,
    permission: BILLING_PERMISSIONS.PATIENT_ACCOUNTS_READ,
  },
  {
    title: 'Charge Sheets',
    description: 'Review posted charge sheets before invoice generation.',
    to: BILLING_ROUTES.CHARGE_SHEETS,
    icon: FileText,
    permission: BILLING_PERMISSIONS.CHARGE_SHEETS_READ,
  },
  {
    title: 'Billing Services',
    description: 'Manage Billing-owned catalog services and draft price versions.',
    to: BILLING_ROUTES.SERVICES,
    icon: ListChecks,
    permission: BILLING_PERMISSIONS.SERVICES_READ,
  },
  {
    title: 'Radiology Billing',
    description: 'Review Radiology service prices and approval-ready versions.',
    to: BILLING_ROUTES.SERVICES_RADIOLOGY,
    icon: Stethoscope,
    permission: BILLING_PERMISSIONS.SERVICE_VERSIONS_READ,
  },
  {
    title: 'Laboratory Billing',
    description: 'Review Laboratory service prices and approval-ready versions.',
    to: BILLING_ROUTES.SERVICES_LABORATORY,
    icon: TestTube,
    permission: BILLING_PERMISSIONS.SERVICE_VERSIONS_READ,
  },
  {
    title: 'Pending Invoices',
    description: 'Review invoices requiring payment, cancellation, or documents.',
    to: `${BILLING_ROUTES.INVOICES}?status=PENDING`,
    icon: ReceiptText,
    permission: BILLING_PERMISSIONS.INVOICES_SEARCH,
  },
  {
    title: 'Pending Payments',
    description: 'Review payment work without relying on frontend totals.',
    to: BILLING_ROUTES.PAYMENTS,
    icon: CreditCard,
    permission: BILLING_PERMISSIONS.PAYMENTS_SEARCH,
  },
];

const recentActivity: readonly WorkspaceShortcut[] = [
  {
    title: 'Invoices',
    description: 'Search invoice history and open business-identifier detail pages.',
    to: BILLING_ROUTES.INVOICES,
    icon: ReceiptText,
    permission: BILLING_PERMISSIONS.INVOICES_SEARCH,
  },
  {
    title: 'Payments',
    description: 'Search payment history and continue allocation or receipt work.',
    to: BILLING_ROUTES.PAYMENTS,
    icon: CreditCard,
    permission: BILLING_PERMISSIONS.PAYMENTS_SEARCH,
  },
  {
    title: 'Receipts',
    description: 'Review issued receipts and reprint approved copies.',
    to: BILLING_ROUTES.RECEIPTS,
    icon: Receipt,
    permission: BILLING_PERMISSIONS.RECEIPTS_SEARCH,
  },
  {
    title: 'Refunds',
    description: 'Review refund requests and processing state.',
    to: BILLING_ROUTES.REFUNDS,
    icon: RotateCcw,
    permission: BILLING_PERMISSIONS.REFUNDS_SEARCH,
  },
  {
    title: 'Financial Ledger',
    description: 'Open immutable financial history when audit review is required.',
    to: BILLING_ROUTES.LEDGER,
    icon: Banknote,
    permission: BILLING_PERMISSIONS.LEDGER_READ,
  },
];

const adminAnalytics: readonly DisabledWorkspaceItem[] = [
  {
    title: 'Revenue Analytics',
    description: 'Admin reporting remains separate from daily operator workflow.',
    icon: BarChart3,
  },
  {
    title: 'Collections Summary',
    description: 'Requires governed aggregate backend reporting endpoints.',
    icon: BarChart3,
  },
  {
    title: 'Outstanding Dashboard',
    description: 'Future analytics should not interrupt patient billing work.',
    icon: BarChart3,
  },
];

export default function BillingHomePage() {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const canUseBilling = usePermission(BILLING_PERMISSIONS.READ);
  const canViewAdminAnalytics = useAnyPermission([
    BILLING_PERMISSIONS.LEDGER_READ,
    BILLING_PERMISSIONS.ADJUSTMENTS_READ,
  ]);
  const pendingApprovalSummary = useBillingServicePendingApprovalSummary(['RADIOLOGY', 'LABORATORY']);
  const pendingCountByCategory = useMemo(
    () =>
      new Map(
        (pendingApprovalSummary.data?.items ?? []).map((item) => [
          item.category,
          item.pendingApprovalCount,
        ])
      ),
    [pendingApprovalSummary.data?.items]
  );
  const todayWorkItems = useMemo(
    () =>
      todayWork.map((item) => {
        if (item.title === 'Radiology Billing') {
          return { ...item, pendingApprovalCount: pendingCountByCategory.get('RADIOLOGY') ?? 0 };
        }
        if (item.title === 'Laboratory Billing') {
          return { ...item, pendingApprovalCount: pendingCountByCategory.get('LABORATORY') ?? 0 };
        }
        return item;
      }),
    [pendingCountByCategory]
  );

  const encodedSearch = useMemo(() => encodeURIComponent(searchText.trim()), [searchText]);

  const submitPatientSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const suffix = encodedSearch ? `?search=${encodedSearch}` : '';
    navigate(`${BILLING_ROUTES.PATIENT_ACCOUNTS}${suffix}`);
  };

  return (
    <section className="space-y-6" aria-labelledby="billing-workspace-title">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing</p>
          <h2 id="billing-workspace-title" className="mt-1 text-2xl font-bold text-gray-900">
            {BILLING_MODULE_NAME} Workspace
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-gray-600">
            Search the patient first, then move directly into invoice, payment, refund, final bill,
            and document work.
          </p>
        </div>
        <Badge variant="success" size="md">
          Operator Workspace
        </Badge>
      </div>

      <Card shadow className="border-blue-100 bg-white">
        <CardBody className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Find Patient or Billing Document
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Search by patient number, patient name, mobile, invoice number, PFA number, payment
              number, receipt number, or refund number.
            </p>
          </div>
          <form
            className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto]"
            onSubmit={submitPatientSearch}
          >
            <Input
              aria-label="Billing workspace search"
              label="Search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Patient, mobile, PFA, invoice, payment, receipt, or refund number"
            />
            <div className="flex items-end">
              <Button type="submit" leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}>
                Search Patients
              </Button>
            </div>
            <WorkspaceSearchLink to={BILLING_ROUTES.INVOICES} search={encodedSearch}>
              Search Invoices
            </WorkspaceSearchLink>
            <WorkspaceSearchLink to={BILLING_ROUTES.PAYMENTS} search={encodedSearch}>
              Search Payments
            </WorkspaceSearchLink>
          </form>
        </CardBody>
      </Card>

      <section className="space-y-3" aria-labelledby="quick-actions-title">
        <SectionHeading
          id="quick-actions-title"
          title="Quick Actions"
          description="Primary billing actions are available without passing through KPI or reporting panels."
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {quickActions.map((action) => (
            <ActionCard key={action.title} action={action} />
          ))}
        </div>
      </section>

      <section className="space-y-3" aria-labelledby="todays-work-title">
        <SectionHeading
          id="todays-work-title"
          title="Today's Work"
          description="Operational work areas for the current billing queue."
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {todayWorkItems.map((item) => (
            <ShortcutCard key={item.title} item={item} />
          ))}
        </div>
      </section>

      <section className="space-y-3" aria-labelledby="recent-activity-title">
        <SectionHeading
          id="recent-activity-title"
          title="Recent Activity"
          description="Open completed modules quickly. Lists remain inside each module to preserve existing search and pagination behavior."
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {recentActivity.map((item) => (
            <ShortcutCard key={item.title} item={item} compact />
          ))}
        </div>
      </section>

      {canUseBilling && canViewAdminAnalytics && (
        <section className="space-y-3" aria-labelledby="admin-analytics-title">
          <SectionHeading
            id="admin-analytics-title"
            title="Reports / Analytics"
            description="Admin analytics stay discoverable but no longer dominate daily billing operations."
          />
          <div className="grid gap-4 md:grid-cols-3">
            {adminAnalytics.map((item) => (
              <DisabledCard key={item.title} item={item} />
            ))}
          </div>
        </section>
      )}
    </section>
  );
}

function WorkspaceSearchLink({
  to,
  search,
  children,
}: {
  readonly to: string;
  readonly search: string;
  readonly children: string;
}) {
  const href = search ? `${to}?search=${search}` : to;

  return (
    <div className="flex items-end">
      <Link
        to={href}
        className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md border border-blue-600 bg-white px-4 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        {children}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

function SectionHeading({
  id,
  title,
  description,
}: {
  readonly id: string;
  readonly title: string;
  readonly description: string;
}) {
  return (
    <div>
      <h3 id={id} className="text-base font-semibold text-gray-900">
        {title}
      </h3>
      <p className="mt-1 text-sm text-gray-600">{description}</p>
    </div>
  );
}

function ActionCard({ action }: { readonly action: WorkspaceAction }) {
  const Icon = action.icon;
  const allowed = usePermission(action.permission);

  return (
    <Card shadow className={action.primary ? 'border-blue-200 bg-blue-50/30' : 'bg-white'}>
      <CardBody className="flex h-full flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-blue-50 text-blue-700">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant={allowed ? 'success' : 'outline'}>
            {allowed ? 'Available' : 'Restricted'}
          </Badge>
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-base font-semibold text-gray-900">{action.title}</h4>
          <p className="mt-2 text-sm text-gray-600">{action.description}</p>
        </div>
        {allowed ? (
          <Link
            to={action.to}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-blue-600 bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Open
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          <span className="inline-flex w-full items-center justify-center rounded-md border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-500">
            Permission required
          </span>
        )}
      </CardBody>
    </Card>
  );
}

function ShortcutCard({
  item,
  compact = false,
}: {
  readonly item: WorkspaceShortcut;
  readonly compact?: boolean;
}) {
  const Icon = item.icon;
  const allowed = usePermission(item.permission);

  return (
    <Card className="bg-white">
      <CardBody className={compact ? 'space-y-3 p-4' : 'space-y-4'}>
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-gray-100 text-gray-700">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-semibold text-gray-900">{item.title}</h4>
              {item.pendingApprovalCount !== undefined && item.pendingApprovalCount > 0 && (
                <Badge variant="warning">{item.pendingApprovalCount}</Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-gray-600">{item.description}</p>
          </div>
        </div>
        {allowed ? (
          <Link
            to={item.to}
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Open work area
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          <span className="text-sm font-medium text-gray-500">Restricted</span>
        )}
      </CardBody>
    </Card>
  );
}

function DisabledCard({ item }: { readonly item: DisabledWorkspaceItem }) {
  const Icon = item.icon;

  return (
    <Card className="bg-gray-50">
      <CardBody className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-white text-gray-500">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="outline">Admin only</Badge>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-gray-700">{item.title}</h4>
          <p className="mt-1 text-sm text-gray-500">{item.description}</p>
        </div>
      </CardBody>
    </Card>
  );
}
