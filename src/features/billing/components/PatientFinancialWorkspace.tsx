import { useId, useMemo, useState } from 'react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  ClipboardList,
  Download,
  Eye,
  FileText,
  History,
  LayoutDashboard,
  Printer,
  ReceiptText,
  ScrollText,
  Share2,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  ErrorState,
  Skeleton,
} from '../../../components/shared';
import { useAuth } from '../../../context/useAuth';
import { hasPermission } from '../../../utils/permissions';
import {
  formatInvoiceCurrency,
  formatInvoiceDate,
  getInvoiceStatusLabel,
  getPfaPatientName,
  getPfaStatusLabel,
  getPaymentStatusLabel,
} from '../utils';
import type {
  InvoiceResponseDto,
  LedgerResponseDto,
  PatientFinancialAccountDto,
  PendingChargeDto,
  PendingChargeGroupDto,
  PendingChargeQueryParams,
  PendingChargesMetadataDto,
  PendingChargesPaginationDto,
  PendingChargeSummaryDto,
  PaymentResponseDto,
  ReceiptResponseDto,
  RefundResponseDto,
} from '../types';

export type WorkspaceVisualState = 'loading' | 'empty' | 'error' | 'ready';

interface WorkspaceTab {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly icon: ReactNode;
  readonly content: ReactNode;
}

interface WorkspaceSectionProps {
  readonly title: string;
  readonly description?: string;
  readonly children: ReactNode;
  readonly className?: string;
}

interface WorkspaceCardProps {
  readonly title: string;
  readonly description: string;
  readonly icon: ReactNode;
}

interface WorkspaceDocumentItem {
  readonly type: string;
  readonly title: string;
  readonly businessNumber: string;
  readonly status: string;
  readonly createdDate: string;
  readonly version: string;
  readonly amount?: string;
}

interface WorkspaceTimelineEvent {
  readonly category: 'clinical' | 'financial' | 'documents' | 'system';
  readonly label: string;
  readonly reference: string;
  readonly detail: string;
  readonly date: string;
}

interface WorkspaceAuditItem {
  readonly action: string;
  readonly performedBy: string;
  readonly date: string;
  readonly module: string;
  readonly result: string;
}

interface WorkspaceOptionalDataState {
  readonly pfa?: PatientFinancialAccountDto;
  readonly invoices?: readonly InvoiceResponseDto[];
  readonly payments?: readonly PaymentResponseDto[];
  readonly receipts?: readonly ReceiptResponseDto[];
  readonly refunds?: readonly RefundResponseDto[];
  readonly ledgers?: readonly LedgerResponseDto[];
  readonly pendingCharges?: readonly PendingChargeDto[];
  readonly pendingChargeGroups?: readonly PendingChargeGroupDto[];
  readonly pendingChargeSummary?: PendingChargeSummaryDto;
  readonly pendingChargeMetadata?: PendingChargesMetadataDto;
  readonly pendingChargePagination?: PendingChargesPaginationDto;
  readonly pendingChargeQuery?: Partial<PendingChargeQueryParams>;
  readonly onPendingChargeQueryChange?: Dispatch<SetStateAction<Partial<PendingChargeQueryParams>>>;
  readonly invoiceCount?: number;
  readonly paymentCount?: number;
  readonly receiptCount?: number;
  readonly refundCount?: number;
  readonly ledgerCount?: number;
  readonly isRelatedLoading?: boolean;
  readonly hasRelatedError?: boolean;
  readonly isPendingChargesLoading?: boolean;
  readonly isPendingChargesRefreshing?: boolean;
  readonly hasPendingChargesError?: boolean;
}

const NOT_AVAILABLE = 'Not available';

function humanizeToken(value: string): string {
  return value.replace(/_/g, ' ');
}

function formatCount(value: number | undefined): string {
  return typeof value === 'number' ? String(value) : NOT_AVAILABLE;
}

function patientBusinessNumber(account: PatientFinancialAccountDto | undefined): string {
  return account?.patient?.patientId ?? NOT_AVAILABLE;
}

function latestDate(
  records: readonly { readonly createdAt?: string; readonly updatedAt?: string }[]
): string {
  const [latest] = records
    .map((record) => record.updatedAt ?? record.createdAt)
    .filter(Boolean)
    .sort()
    .reverse();

  return latest ? formatInvoiceDate(latest) : NOT_AVAILABLE;
}

function formatNullableCurrency(value: number | null | undefined): string {
  return typeof value === 'number' ? formatInvoiceCurrency(value) : NOT_AVAILABLE;
}

function formatUnknownCurrency(value: unknown): string {
  return typeof value === 'number' ? formatInvoiceCurrency(value) : NOT_AVAILABLE;
}

function buildDocumentItems(data: WorkspaceOptionalDataState): WorkspaceDocumentItem[] {
  return [
    ...(data.invoices ?? []).map((invoice) => ({
      type: 'Invoice',
      title: 'Invoice',
      businessNumber: invoice.invoiceNumber,
      status: getInvoiceStatusLabel(invoice.status),
      createdDate: invoice.createdAt,
      version: `v${invoice.version}`,
      amount: formatInvoiceCurrency(invoice.netPayableAmount),
    })),
    ...(data.receipts ?? []).map((receipt) => ({
      type: 'Receipt',
      title: 'Payment Receipt',
      businessNumber: receipt.receiptNumber,
      status: humanizeToken(receipt.status),
      createdDate: receipt.createdAt,
      version: receipt.isReissue ? 'Reissue' : 'Original',
      amount: formatInvoiceCurrency(receipt.receiptAmount),
    })),
    ...(data.refunds ?? []).map((refund) => ({
      type: 'Refund Receipt',
      title: 'Refund Receipt',
      businessNumber: refund.refundNumber,
      status: humanizeToken(refund.status),
      createdDate: refund.createdAt,
      version: `v${refund.version}`,
      amount: formatInvoiceCurrency(refund.amount),
    })),
  ].sort((first, second) => second.createdDate.localeCompare(first.createdDate));
}

function buildTimelineEvents(data: WorkspaceOptionalDataState): WorkspaceTimelineEvent[] {
  const chargeEvents = (data.pendingCharges ?? []).map((charge) => ({
    category: 'financial' as const,
    label: 'Charge Added',
    reference: charge.businessIdentifier,
    detail: `${charge.serviceName} - ${humanizeToken(charge.financialStatus)}`,
    date: charge.createdDate,
  }));
  const invoiceEvents = (data.invoices ?? []).map((invoice) => ({
    category: 'financial' as const,
    label: 'Invoice Generated',
    reference: invoice.invoiceNumber,
    detail: getInvoiceStatusLabel(invoice.status),
    date: invoice.invoiceDate,
  }));
  const paymentEvents = (data.payments ?? []).map((payment) => ({
    category: 'financial' as const,
    label: 'Payment Received',
    reference: payment.paymentNumber,
    detail: getPaymentStatusLabel(payment.status),
    date: payment.paymentDate,
  }));
  const receiptEvents = (data.receipts ?? []).map((receipt) => ({
    category: 'documents' as const,
    label: 'Document Generated',
    reference: receipt.receiptNumber,
    detail: `Receipt ${humanizeToken(receipt.status)}`,
    date: receipt.issuedAt,
  }));
  const refundEvents = (data.refunds ?? []).map((refund) => ({
    category: 'financial' as const,
    label: 'Refund',
    reference: refund.refundNumber,
    detail: humanizeToken(refund.status),
    date: refund.createdAt,
  }));
  const registrationEvent = data.pfa
    ? [
        {
          category: 'system' as const,
          label: 'Registration',
          reference: data.pfa.pfaNumber,
          detail: getPfaStatusLabel(data.pfa.status),
          date: data.pfa.openedAt,
        },
      ]
    : [];

  return [
    ...chargeEvents,
    ...invoiceEvents,
    ...paymentEvents,
    ...receiptEvents,
    ...refundEvents,
    ...registrationEvent,
  ].sort((first, second) => second.date.localeCompare(first.date));
}

function buildAuditItems(data: WorkspaceOptionalDataState): WorkspaceAuditItem[] {
  const items = [
    ...(data.invoices ?? []).map((invoice) => ({
      action: 'Invoice record updated',
      performedBy: invoice.finalizedBy ?? invoice.cancelledBy ?? 'System',
      date: invoice.updatedAt,
      module: 'Invoices',
      result: getInvoiceStatusLabel(invoice.status),
    })),
    ...(data.payments ?? []).map((payment) => ({
      action: 'Payment record updated',
      performedBy: payment.completedBy ?? 'System',
      date: payment.updatedAt,
      module: 'Payments',
      result: getPaymentStatusLabel(payment.status),
    })),
    ...(data.receipts ?? []).map((receipt) => ({
      action: 'Receipt issued',
      performedBy: receipt.issuedBy ?? 'System',
      date: receipt.issuedAt,
      module: 'Receipts',
      result: humanizeToken(receipt.status),
    })),
    ...(data.refunds ?? []).map((refund) => ({
      action: 'Refund record updated',
      performedBy: refund.updatedBy ?? refund.createdBy ?? 'System',
      date: refund.updatedAt,
      module: 'Refunds',
      result: humanizeToken(refund.status),
    })),
  ];

  return items.sort((first, second) => second.date.localeCompare(first.date));
}

export function PatientWorkspaceLayout({ children }: { readonly children: ReactNode }) {
  return (
    <section className="space-y-6" aria-labelledby="patient-financial-workspace-title">
      {children}
    </section>
  );
}

export function PatientWorkspaceHeader() {
  return (
    <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="text-sm font-medium text-blue-700">Billing / Patient Financial Workspace</p>
        <h2
          id="patient-financial-workspace-title"
          className="mt-1 text-2xl font-bold text-gray-900"
        >
          Patient Financial Workspace
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-gray-600">
          Structural workspace foundation for patient-centric billing operations. Business data and
          financial actions will be integrated in later EF phases.
        </p>
      </div>
      <Badge variant="outline" size="md">
        EF1B Read Only
      </Badge>
    </header>
  );
}

export function WorkspaceSection({
  title,
  description,
  children,
  className = '',
}: WorkspaceSectionProps) {
  const sectionId = workspaceSectionId(title);

  return (
    <Card id={sectionId} shadow className={`bg-white ${className}`}>
      <CardHeader>
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          {description ? <p className="mt-1 text-sm text-gray-600">{description}</p> : null}
        </div>
      </CardHeader>
      <CardBody>{children}</CardBody>
    </Card>
  );
}

function workspaceSectionId(title: string): string | undefined {
  const normalizedTitle = title.toLowerCase();
  if (normalizedTitle.includes('charge review')) return 'workspace-charge-review';
  if (normalizedTitle.includes('documents')) return 'workspace-documents';
  if (normalizedTitle.includes('timeline')) return 'workspace-timeline';
  if (normalizedTitle.includes('history')) return 'workspace-history';
  if (normalizedTitle.includes('audit')) return 'workspace-audit';
  return undefined;
}

export function WorkspaceCard({ title, description, icon }: WorkspaceCardProps) {
  return (
    <div className="flex min-h-24 items-start gap-3 rounded-md border border-gray-200 bg-gray-50 p-4">
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white text-blue-700">
        {icon}
      </span>
      <div className="min-w-0">
        <h4 className="text-sm font-semibold text-gray-900">{title}</h4>
        <p className="mt-1 text-sm text-gray-600">{description}</p>
      </div>
    </div>
  );
}

export function WorkspacePlaceholder({
  title,
  description,
}: {
  readonly title: string;
  readonly description: string;
}) {
  return (
    <div className="rounded-md border border-dashed border-gray-300 bg-gray-50 p-5 text-sm text-gray-600">
      <p className="font-medium text-gray-900">{title}</p>
      <p className="mt-1">{description}</p>
    </div>
  );
}

export function WorkspaceEmptyState() {
  return (
    <EmptyState
      title="Workspace data unavailable"
      description="No existing patient financial account is available from the current read-only backend contract."
    />
  );
}

export function WorkspacePatientContext({ pfa }: { readonly pfa?: PatientFinancialAccountDto }) {
  if (!pfa) {
    return (
      <WorkspaceSection
        title="Patient Header"
        description="Read-only patient and visit context from existing backend data."
      >
        <WorkspaceEmptyState />
      </WorkspaceSection>
    );
  }

  const details = [
    ['Patient Name', getPfaPatientName(pfa)],
    ['UHID', NOT_AVAILABLE],
    ['Patient Number', patientBusinessNumber(pfa)],
    ['PFA Number', pfa.pfaNumber],
    ['Visit Number', NOT_AVAILABLE],
    ['Visit Type', NOT_AVAILABLE],
    ['Department', NOT_AVAILABLE],
    ['Primary Doctor', NOT_AVAILABLE],
    ['Admission Status', getPfaStatusLabel(pfa.status)],
    ['Corporate Status', NOT_AVAILABLE],
    ['Insurance Status', NOT_AVAILABLE],
    ['Admission Date', formatInvoiceDate(pfa.openedAt)],
  ] as const;

  return (
    <WorkspaceSection
      title="Patient Header"
      description="Business identifiers only; internal technical identifiers remain hidden."
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {details.map(([label, value]) => (
          <div key={label} className="rounded-md border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs font-semibold uppercase text-gray-500">{label}</p>
            <p className="mt-1 break-words text-sm font-medium text-gray-900">{value}</p>
          </div>
        ))}
      </div>
    </WorkspaceSection>
  );
}

export function WorkspaceJourneyProgress({ data }: { readonly data: WorkspaceOptionalDataState }) {
  const steps = [
    ['Registration', data.pfa ? 'Available' : 'Pending'],
    ['Appointment', 'Not available'],
    ['Consultation', 'Not available'],
    ['Lab Ordered', 'Not available'],
    ['Pharmacy', 'Not available'],
    ['Invoice', (data.invoiceCount ?? 0) > 0 ? 'Available' : 'Pending'],
    ['Payment', (data.paymentCount ?? 0) > 0 ? 'Available' : 'Pending'],
    ['Completed', data.pfa?.status === 'CLOSED' ? 'Available' : 'Pending'],
  ] as const;

  return (
    <WorkspaceSection
      title="Journey Progress"
      description="Read-only status indicators from currently available records only."
    >
      <div
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8"
        aria-label="Journey progress"
      >
        {steps.map(([step, state]) => (
          <div key={step} className="rounded-md border border-gray-200 bg-gray-50 p-3 text-center">
            <span className="block text-xs font-semibold uppercase text-gray-500">{state}</span>
            <span className="mt-1 block text-sm font-medium text-gray-900">{step}</span>
          </div>
        ))}
      </div>
    </WorkspaceSection>
  );
}

export function WorkspaceSummaryPanel({
  data = {},
}: {
  readonly data?: WorkspaceOptionalDataState;
}) {
  const pfa = data.pfa;
  const pendingSummary = data.pendingChargeSummary;
  const summaryCards = [
    ['Outstanding', pfa ? formatInvoiceCurrency(pfa.outstandingAmount) : NOT_AVAILABLE],
    ['Advance', pfa ? formatInvoiceCurrency(pfa.advanceBalance) : NOT_AVAILABLE],
    [
      'Pending Amount',
      pendingSummary ? formatNullableCurrency(pendingSummary.pendingAmount) : NOT_AVAILABLE,
    ],
    ['Paid Amount', NOT_AVAILABLE],
    ['Refund Amount', NOT_AVAILABLE],
    ['Pending Charges Count', formatCount(pendingSummary?.chargeCount)],
    ['Department Groups', formatCount(pendingSummary?.departmentCount)],
    ['Invoices Count', formatCount(data.invoiceCount)],
    ['Payments Count', formatCount(data.paymentCount)],
    ['Receipts Count', formatCount(data.receiptCount)],
  ] as const;

  return (
    <section aria-labelledby="workspace-summary-title" className="space-y-3">
      <div>
        <h3 id="workspace-summary-title" className="text-base font-semibold text-gray-900">
          Financial Summary
        </h3>
        <p className="mt-1 text-sm text-gray-600">
          Existing backend values only. Missing values remain clearly marked.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {summaryCards.map(([title, value]) => (
          <Card key={title} className="bg-white">
            <p className="text-xs font-semibold uppercase text-gray-500">{title}</p>
            <p className="mt-2 text-sm font-semibold text-gray-900">{value}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function WorkspaceChargeReviewPanel({
  data = {},
}: {
  readonly data?: WorkspaceOptionalDataState;
}) {
  const { user } = useAuth();
  const [expandedDepartments, setExpandedDepartments] = useState<ReadonlySet<string>>(new Set());
  const [sourceModuleFilter, setSourceModuleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<NonNullable<PendingChargeQueryParams['sortBy']>>('date');
  const [sortDirection, setSortDirection] =
    useState<NonNullable<PendingChargeQueryParams['sortDirection']>>('desc');

  const groups = useMemo(() => data.pendingChargeGroups ?? [], [data.pendingChargeGroups]);
  const charges = useMemo(() => data.pendingCharges ?? [], [data.pendingCharges]);
  const summary = data.pendingChargeSummary;
  const pagination = data.pendingChargePagination;
  const metadata = data.pendingChargeMetadata;
  const onPendingChargeQueryChange = data.onPendingChargeQueryChange;
  const currentPage = pagination?.page ?? data.pendingChargeQuery?.page ?? 0;

  const sourceModules = useMemo(
    () =>
      Array.from(
        new Map(charges.map((charge) => [charge.sourceModule, humanizeToken(charge.sourceModule)]))
      ).sort(([, first], [, second]) => first.localeCompare(second)),
    [charges]
  );
  const statuses = useMemo(
    () => Array.from(new Set(charges.map((charge) => charge.financialStatus))).sort(),
    [charges]
  );

  const displayedGroups = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const directionMultiplier = sortDirection === 'asc' ? 1 : -1;

    const compareCharges = (first: PendingChargeDto, second: PendingChargeDto) => {
      const compareString = (left: string, right: string) =>
        left.localeCompare(right) * directionMultiplier;
      const compareNumber = (left: number, right: number) => (left - right) * directionMultiplier;

      if (sortBy === 'department') return compareString(first.department, second.department);
      if (sortBy === 'amount') return compareNumber(first.netAmount, second.netAmount);
      if (sortBy === 'status') return compareString(first.financialStatus, second.financialStatus);
      if (sortBy === 'service') return compareString(first.serviceName, second.serviceName);
      if (sortBy === 'chargeNumber') return compareString(first.chargeNumber, second.chargeNumber);
      return compareString(first.createdDate, second.createdDate);
    };

    return groups
      .map((group) => ({
        ...group,
        charges: group.charges
          .filter((charge) => {
            const matchesSearch =
              !normalizedSearch ||
              charge.chargeNumber.toLowerCase().includes(normalizedSearch) ||
              charge.businessIdentifier.toLowerCase().includes(normalizedSearch) ||
              charge.serviceName.toLowerCase().includes(normalizedSearch) ||
              (charge.chargeSheetNumber?.toLowerCase().includes(normalizedSearch) ?? false) ||
              (charge.sourceNavigation?.sourceBusinessIdentifier
                ?.toLowerCase()
                .includes(normalizedSearch) ??
                false) ||
              (charge.sourceNavigation?.sourceServiceIdentifier
                ?.toLowerCase()
                .includes(normalizedSearch) ??
                false) ||
              (charge.sourceNavigation?.sourceDisplayName
                ?.toLowerCase()
                .includes(normalizedSearch) ??
                false) ||
              charge.patient.displayName.toLowerCase().includes(normalizedSearch) ||
              charge.patient.patientNumber.toLowerCase().includes(normalizedSearch) ||
              (charge.pfa?.pfaNumber.toLowerCase().includes(normalizedSearch) ?? false);
            const matchesDepartment =
              sourceModuleFilter === 'ALL' || charge.sourceModule === sourceModuleFilter;
            const matchesStatus = statusFilter === 'ALL' || charge.financialStatus === statusFilter;
            const matchesDate = !dateFilter || charge.createdDate.startsWith(dateFilter);

            return matchesSearch && matchesDepartment && matchesStatus && matchesDate;
          })
          .slice()
          .sort(compareCharges),
      }))
      .filter((group) => group.charges.length > 0);
  }, [dateFilter, groups, search, sortBy, sortDirection, sourceModuleFilter, statusFilter]);

  const departmentKeys = displayedGroups.map((group) => group.key);
  const expanded = expandedDepartments.size === 0 ? new Set(departmentKeys) : expandedDepartments;

  const toggleDepartment = (department: string) => {
    const next = new Set(expanded);
    if (next.has(department)) {
      next.delete(department);
    } else {
      next.add(department);
    }
    setExpandedDepartments(next);
  };

  if (data.hasPendingChargesError) {
    return (
      <WorkspaceSection
        title="Charge Review"
        description="Enterprise pending charge data could not be loaded."
      >
        <ErrorState
          title="Unable to load charges"
          description="The Enterprise Pending Charge API request failed. No fallback or mock charge data is used."
        />
      </WorkspaceSection>
    );
  }

  return (
    <WorkspaceSection
      title="Charge Review"
      description="Read-only department charge review using the Enterprise Pending Charge API. No invoice, payment, approval, or edit action is available."
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs font-semibold uppercase text-gray-500">Total Pending Charges</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">
              {formatCount(summary?.chargeCount)}
            </p>
          </div>
          <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs font-semibold uppercase text-gray-500">Total Pending Amount</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">
              {formatNullableCurrency(summary?.pendingAmount)}
            </p>
          </div>
          <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs font-semibold uppercase text-gray-500">Department Groups</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">
              {formatCount(summary?.departmentCount)}
            </p>
          </div>
          <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs font-semibold uppercase text-gray-500">Aggregation</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">
              {metadata?.aggregationVersion ?? NOT_AVAILABLE}
            </p>
          </div>
        </div>

        {metadata ? (
          <p className="text-xs text-gray-500">
            Generated {formatInvoiceDate(metadata.generatedAt)} for {metadata.pfaNumber}
            {data.isPendingChargesRefreshing ? ' · Refreshing' : ''}
          </p>
        ) : null}

        <div className="grid gap-3 lg:grid-cols-[minmax(12rem,1fr)_12rem_12rem_12rem_12rem]">
          <label className="text-sm font-medium text-gray-700">
            Search
            <input
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              placeholder="Charge number"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Department
            <select
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              value={sourceModuleFilter}
              onChange={(event) => setSourceModuleFilter(event.target.value)}
            >
              <option value="ALL">All departments</option>
              {sourceModules.map(([sourceModule, label]) => (
                <option key={sourceModule} value={sourceModule}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-gray-700">
            Status
            <select
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="ALL">All statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-gray-700">
            Date
            <input
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              type="date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
            />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Sort
            <select
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value as NonNullable<PendingChargeQueryParams['sortBy']>)
              }
            >
              <option value="department">Department</option>
              <option value="date">Charge Date</option>
              <option value="amount">Amount</option>
              <option value="status">Status</option>
              <option value="service">Service Name</option>
              <option value="chargeNumber">Charge Number</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="text-sm font-medium text-gray-700">
            Direction
            <select
              className="ml-2 rounded-md border border-gray-300 px-3 py-2 text-sm"
              value={sortDirection}
              onChange={(event) =>
                setSortDirection(
                  event.target.value as NonNullable<PendingChargeQueryParams['sortDirection']>
                )
              }
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>
          </label>
          {pagination ? (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>
                Page {pagination.page + 1} of {Math.max(pagination.totalPages, 1)} ·{' '}
                {pagination.totalRecords} charges
              </span>
              <Button
                variant="secondary"
                disabled={pagination.page <= 0}
                onClick={() =>
                  onPendingChargeQueryChange?.((current) => ({
                    ...current,
                    page: Math.max(currentPage - 1, 0),
                  }))
                }
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                disabled={pagination.page + 1 >= pagination.totalPages}
                onClick={() =>
                  onPendingChargeQueryChange?.((current) => ({ ...current, page: currentPage + 1 }))
                }
              >
                Next
              </Button>
            </div>
          ) : null}
        </div>

        {data.isPendingChargesLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : groups.length === 0 ? (
          <WorkspacePlaceholder
            title="No charges available"
            description="No pending charges were returned by the Enterprise Pending Charge API."
          />
        ) : displayedGroups.length === 0 ? (
          <WorkspacePlaceholder
            title="No matching charges"
            description="No loaded pending charges match the current on-screen search or display filters."
          />
        ) : (
          <div className="space-y-3">
            {displayedGroups.map((group) => (
              <div key={group.key} className="rounded-md border border-gray-200">
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-t-md bg-gray-50 px-4 py-3 text-left text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  aria-expanded={expanded.has(group.key)}
                  onClick={() => toggleDepartment(group.key)}
                >
                  <span>{group.label}</span>
                  <span className="text-xs font-medium text-gray-500">
                    {group.chargeCount} charges · {formatNullableCurrency(group.pendingAmount)}
                  </span>
                </button>
                {expanded.has(group.key) ? (
                  <div className="grid gap-3 p-3 lg:grid-cols-2">
                    {group.charges.map((charge) => (
                      <article
                        key={charge.chargeNumber}
                        className="rounded-md border border-gray-200 bg-white p-4"
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className="text-sm font-semibold text-gray-900">
                              {charge.businessIdentifier}
                            </p>
                            <p className="mt-1 text-sm text-gray-600">{charge.serviceName}</p>
                          </div>
                          <Badge variant="outline">{humanizeToken(charge.financialStatus)}</Badge>
                        </div>
                        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                          <div>
                            <dt className="text-xs font-semibold uppercase text-gray-500">
                              Department
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">{charge.department}</dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold uppercase text-gray-500">
                              Patient
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {charge.patient.displayName} · {charge.patient.patientNumber}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold uppercase text-gray-500">PFA</dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {charge.pfa?.pfaNumber ?? NOT_AVAILABLE}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold uppercase text-gray-500">
                              ChargeSheet
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {charge.chargeSheetNumber ?? NOT_AVAILABLE}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold uppercase text-gray-500">
                              Quantity
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">{charge.quantity}</dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold uppercase text-gray-500">
                              Unit Price Snapshot
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {formatNullableCurrency(charge.unitPriceSnapshot)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold uppercase text-gray-500">
                              Discount Snapshot
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {formatUnknownCurrency(charge.discountSnapshot)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold uppercase text-gray-500">
                              GST Snapshot
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {formatUnknownCurrency(charge.taxSnapshot)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold uppercase text-gray-500">
                              Net Amount
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {formatInvoiceCurrency(charge.netAmount)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold uppercase text-gray-500">
                              Created Date
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {formatInvoiceDate(charge.createdDate)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold uppercase text-gray-500">
                              Source
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {humanizeToken(charge.sourceModule)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold uppercase text-gray-500">
                              Source Record
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              <SourceNavigationDisplay
                                charge={charge}
                                canNavigate={canUseSourceNavigation(user, charge)}
                              />
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold uppercase text-gray-500">
                              Source Service
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {charge.sourceNavigation?.sourceServiceIdentifier ?? NOT_AVAILABLE}
                              {charge.sourceNavigation?.sourceDisplayName ? (
                                <span className="block text-xs text-gray-600">
                                  {charge.sourceNavigation.sourceDisplayName}
                                </span>
                              ) : null}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold uppercase text-gray-500">
                              Source Line
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {typeof charge.sourceNavigation?.sourceLineNumber === 'number'
                                ? charge.sourceNavigation.sourceLineNumber
                                : NOT_AVAILABLE}
                            </dd>
                          </div>
                        </dl>
                      </article>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2 border-t border-gray-200 pt-4">
          {['Future Invoice', 'Future Payment', 'Future Refund'].map((action) => (
            <Button key={action} variant="secondary" disabled>
              {action}
            </Button>
          ))}
        </div>
      </div>
    </WorkspaceSection>
  );
}

function canUseSourceNavigation(
  user: ReturnType<typeof useAuth>['user'],
  charge: PendingChargeDto
): boolean {
  const permission = charge.sourceNavigation?.requiredPermission;
  if (!permission) return false;
  return hasPermission(user, permission);
}

function SourceNavigationDisplay({
  charge,
  canNavigate,
}: {
  readonly charge: PendingChargeDto;
  readonly canNavigate: boolean;
}) {
  const source = charge.sourceNavigation;
  const label = source?.sourceBusinessIdentifier ?? NOT_AVAILABLE;

  if (!source?.sourceBusinessIdentifier) return <span>{NOT_AVAILABLE}</span>;
  if (!source.targetRoute || !canNavigate) {
    return (
      <span>
        {label}
        {source.requiredPermission ? (
          <span className="block text-xs text-gray-500">Permission required</span>
        ) : null}
      </span>
    );
  }

  return (
    <Link to={source.targetRoute} className="font-medium text-blue-700 hover:underline">
      {label}
    </Link>
  );
}

export function WorkspaceActionBar() {
  const actions = [
    'Generate Invoice',
    'Receive Payment',
    'Generate Receipt',
    'Issue Refund',
    'Generate Final Bill',
    'Print / PDF',
  ];

  return (
    <section
      aria-labelledby="workspace-actions-title"
      className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
    >
      <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 id="workspace-actions-title" className="text-base font-semibold text-gray-900">
            Smart Actions
          </h3>
          <p className="text-sm text-gray-600">
            Buttons are visible read-only affordances only. No workflow handlers are attached in
            EF1B.
          </p>
        </div>
        <Badge variant="outline">Actions disabled</Badge>
      </div>
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => (
          <Button key={action} variant="secondary" disabled>
            {action}
          </Button>
        ))}
      </div>
    </section>
  );
}

export function WorkspaceTimelinePanel() {
  return <WorkspaceTimelinePanelWithData data={{}} />;
}

export function WorkspaceTimelinePanelWithData({
  data,
}: {
  readonly data: WorkspaceOptionalDataState;
}) {
  const [filter, setFilter] = useState<'all' | WorkspaceTimelineEvent['category']>('all');
  const events = useMemo(() => buildTimelineEvents(data), [data]);
  const filteredEvents =
    filter === 'all' ? events : events.filter((event) => event.category === filter);

  if (!data.pfa) {
    return (
      <WorkspaceSection
        title="Timeline"
        description="Existing events appear here when a patient financial account is available."
      >
        <WorkspaceEmptyState />
      </WorkspaceSection>
    );
  }

  return (
    <WorkspaceSection
      title="Timeline"
      description="Chronological events from existing loaded workspace records only."
    >
      <div className="mb-4 flex flex-wrap gap-2" aria-label="Timeline filters">
        {[
          ['all', 'All'],
          ['clinical', 'Clinical'],
          ['financial', 'Financial'],
          ['documents', 'Documents'],
          ['system', 'System'],
        ].map(([value, label]) => (
          <Button
            key={value}
            type="button"
            variant={filter === value ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setFilter(value as typeof filter)}
          >
            {label}
          </Button>
        ))}
      </div>
      {events.length === 0 ? (
        <WorkspacePlaceholder
          title="No timeline events available"
          description="No existing events were returned for this account."
        />
      ) : filteredEvents.length === 0 ? (
        <WorkspacePlaceholder
          title="No matching timeline events"
          description="No loaded events match the selected timeline category."
        />
      ) : (
        <ol className="space-y-3" aria-label="Workspace timeline">
          {filteredEvents.map((event) => (
            <li key={`${event.label}-${event.reference}`} className="flex gap-3">
              <span className="mt-1 h-3 w-3 rounded-full bg-gray-300" aria-hidden="true" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-gray-900">
                    {event.label}: {event.reference}
                  </p>
                  <Badge variant="outline">{humanizeToken(event.category)}</Badge>
                </div>
                <p className="text-sm text-gray-600">
                  {event.detail} - {formatInvoiceDate(event.date)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </WorkspaceSection>
  );
}

export function WorkspaceHistoryPanel({
  data = {},
}: {
  readonly data?: WorkspaceOptionalDataState;
}) {
  const historyItems = [
    ...(data.invoices ?? []).map((invoice) => ({
      title: 'Invoice',
      reference: invoice.invoiceNumber,
      detail: `${getInvoiceStatusLabel(invoice.status)} - ${formatInvoiceCurrency(invoice.netPayableAmount)}`,
      date: invoice.updatedAt,
      icon: <ReceiptText className="h-5 w-5" aria-hidden="true" />,
    })),
    ...(data.payments ?? []).map((payment) => ({
      title: 'Payment',
      reference: payment.paymentNumber,
      detail: `${getPaymentStatusLabel(payment.status)} - ${formatInvoiceCurrency(payment.amount)}`,
      date: payment.updatedAt,
      icon: <ClipboardList className="h-5 w-5" aria-hidden="true" />,
    })),
    ...(data.receipts ?? []).map((receipt) => ({
      title: 'Receipt',
      reference: receipt.receiptNumber,
      detail: `${humanizeToken(receipt.status)} - ${formatInvoiceCurrency(receipt.receiptAmount)}`,
      date: receipt.createdAt,
      icon: <FileText className="h-5 w-5" aria-hidden="true" />,
    })),
    ...(data.refunds ?? []).map((refund) => ({
      title: 'Refund',
      reference: refund.refundNumber,
      detail: `${humanizeToken(refund.status)} - ${formatInvoiceCurrency(refund.amount)}`,
      date: refund.updatedAt,
      icon: <History className="h-5 w-5" aria-hidden="true" />,
    })),
    ...(data.ledgers ?? []).map((ledger) => ({
      title: 'Ledger',
      reference: ledger.sourceAggregateId,
      detail: `${humanizeToken(ledger.eventType)} - ${formatInvoiceCurrency(ledger.amount)}`,
      date: ledger.eventTimestamp,
      icon: <ScrollText className="h-5 w-5" aria-hidden="true" />,
    })),
  ].sort((first, second) => second.date.localeCompare(first.date));

  return (
    <WorkspaceSection
      title="History"
      description="Newest-first history from existing invoice, payment, receipt, refund, and ledger records."
    >
      {historyItems.length === 0 ? (
        <WorkspacePlaceholder
          title="No history available"
          description="No existing financial history records were returned for this account."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {historyItems.map((item) => (
            <WorkspaceCard
              key={`${item.title}-${item.reference}-${item.date}`}
              title={`${item.title} ${item.reference}`}
              description={`${item.detail} - ${formatInvoiceDate(item.date)}`}
              icon={item.icon}
            />
          ))}
        </div>
      )}
    </WorkspaceSection>
  );
}

export function WorkspaceDocumentPanel({
  data = {},
}: {
  readonly data?: WorkspaceOptionalDataState;
}) {
  const documents = buildDocumentItems(data);

  return (
    <WorkspaceSection
      title="Documents"
      description="Existing document records only. Actions remain disabled unless already supported by existing framework integrations."
    >
      {documents.length === 0 ? (
        <WorkspacePlaceholder
          title="No documents available"
          description="Invoice, final bill, receipt, refund receipt, prescription, lab report, radiology report, and discharge summary records are listed only when returned by existing APIs."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {documents.map((document) => (
            <DocumentCard key={`${document.type}-${document.businessNumber}`} document={document} />
          ))}
        </div>
      )}
    </WorkspaceSection>
  );
}

function DocumentCard({ document }: { readonly document: WorkspaceDocumentItem }) {
  return (
    <article className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="rounded-md bg-blue-50 p-2 text-blue-700">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-gray-900">{document.title}</h4>
            <p className="mt-1 break-words text-sm font-medium text-gray-700">
              {document.businessNumber}
            </p>
          </div>
        </div>
        <Badge variant="outline">{document.status}</Badge>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase text-gray-500">Type</dt>
          <dd className="mt-1 text-gray-900">{document.type}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-gray-500">Version</dt>
          <dd className="mt-1 text-gray-900">{document.version}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-gray-500">Created</dt>
          <dd className="mt-1 text-gray-900">{formatInvoiceDate(document.createdDate)}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-gray-500">Amount</dt>
          <dd className="mt-1 text-gray-900">{document.amount ?? NOT_AVAILABLE}</dd>
        </div>
      </dl>
      <div
        className="mt-4 flex flex-wrap gap-2"
        aria-label={`${document.businessNumber} document actions`}
      >
        {[
          ['Preview', Eye],
          ['Download', Download],
          ['Print', Printer],
          ['Share', Share2],
        ].map(([label, Icon]) => (
          <Button
            key={label as string}
            type="button"
            variant="secondary"
            size="sm"
            disabled
            leftIcon={<Icon className="h-4 w-4" aria-hidden="true" />}
          >
            {label as string}
          </Button>
        ))}
      </div>
    </article>
  );
}

export function WorkspaceAuditPanel({ data = {} }: { readonly data?: WorkspaceOptionalDataState }) {
  const auditItems = buildAuditItems(data);

  return (
    <WorkspaceSection
      title="Audit"
      description="Read-only audit information from existing financial record fields only."
    >
      {auditItems.length === 0 ? (
        <WorkspacePlaceholder
          title="Audit event stream not connected"
          description="No dedicated audit API is consumed in this phase. Existing record audit fields appear here when available."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {auditItems.map((item) => (
            <article
              key={`${item.module}-${item.action}-${item.date}`}
              className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">{item.action}</h4>
                  <p className="mt-1 text-sm text-gray-600">{item.module}</p>
                </div>
                <Badge variant="outline">{item.result}</Badge>
              </div>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase text-gray-500">Performed By</dt>
                  <dd className="mt-1 text-sm text-gray-900">{item.performedBy}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase text-gray-500">Date</dt>
                  <dd className="mt-1 text-sm text-gray-900">{formatInvoiceDate(item.date)}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}
    </WorkspaceSection>
  );
}

export function WorkspaceTabs({ data = {} }: { readonly data?: WorkspaceOptionalDataState }) {
  const baseId = useId();
  const tabs: readonly WorkspaceTab[] = [
    {
      id: 'overview',
      label: 'Overview',
      description: 'Workspace overview placeholder',
      icon: <LayoutDashboard className="h-4 w-4" aria-hidden="true" />,
      content: (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <WorkspaceSection
            title="Overview"
            description="Patient header, alerts, journey, and summary are populated only from existing read-only data."
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <WorkspaceCard
                title="Patient Header"
                description={data.pfa ? getPfaPatientName(data.pfa) : NOT_AVAILABLE}
                icon={<UserRound className="h-5 w-5" aria-hidden="true" />}
              />
              <WorkspaceCard
                title="Financial Alerts"
                description={
                  data.hasRelatedError
                    ? 'Some read-only records could not load'
                    : 'No alert rules executed'
                }
                icon={<AlertCircle className="h-5 w-5" aria-hidden="true" />}
              />
              <WorkspaceCard
                title="Journey Progress"
                description={data.pfa ? getPfaStatusLabel(data.pfa.status) : NOT_AVAILABLE}
                icon={<ClipboardList className="h-5 w-5" aria-hidden="true" />}
              />
              <WorkspaceCard
                title="Audit Readiness"
                description={`Latest update: ${latestDate([...(data.invoices ?? []), ...(data.payments ?? [])])}`}
                icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
              />
            </div>
          </WorkspaceSection>
          <WorkspaceTimelinePanelWithData data={data} />
        </div>
      ),
    },
    {
      id: 'charges',
      label: 'Charges',
      description: 'Charge review placeholder',
      icon: <ClipboardList className="h-4 w-4" aria-hidden="true" />,
      content: <WorkspaceChargeReviewPanel data={data} />,
    },
    {
      id: 'documents',
      label: 'Documents',
      description: 'Document placeholders',
      icon: <FileText className="h-4 w-4" aria-hidden="true" />,
      content: <WorkspaceDocumentPanel data={data} />,
    },
    {
      id: 'history',
      label: 'History',
      description: 'History placeholders',
      icon: <History className="h-4 w-4" aria-hidden="true" />,
      content: <WorkspaceHistoryPanel data={data} />,
    },
    {
      id: 'timeline',
      label: 'Timeline',
      description: 'Timeline placeholders',
      icon: <Bell className="h-4 w-4" aria-hidden="true" />,
      content: <WorkspaceTimelinePanelWithData data={data} />,
    },
    {
      id: 'audit',
      label: 'Audit',
      description: 'Audit placeholders',
      icon: <ShieldCheck className="h-4 w-4" aria-hidden="true" />,
      content: <WorkspaceAuditPanel data={data} />,
    },
  ];
  const [activeTabId, setActiveTabId] = useState(tabs[0].id);
  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0];

  return (
    <section aria-labelledby="workspace-tabs-title" className="space-y-4">
      <div>
        <h3 id="workspace-tabs-title" className="sr-only">
          Workspace sections
        </h3>
        <div
          className="overflow-x-auto rounded-lg border border-gray-200 bg-white p-1"
          role="tablist"
          aria-label="Patient financial workspace sections"
        >
          <div className="flex min-w-max gap-1">
            {tabs.map((tab) => {
              const selected = tab.id === activeTabId;
              return (
                <button
                  key={tab.id}
                  id={`${baseId}-${tab.id}-tab`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`${baseId}-${tab.id}-panel`}
                  className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                    selected ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'
                  }`}
                  onClick={() => setActiveTabId(tab.id)}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div
        id={`${baseId}-${activeTab.id}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-${activeTab.id}-tab`}
        tabIndex={0}
        className="focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        <p className="sr-only">{activeTab.description}</p>
        {activeTab.content}
      </div>
    </section>
  );
}

export function WorkspaceVisualStates() {
  const states: readonly WorkspaceVisualState[] = ['loading', 'empty', 'error', 'ready'];

  return (
    <WorkspaceSection
      title="Visual States"
      description="EF1A visual state placeholders for later integration."
    >
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {states.map((state) => (
          <div key={state} className="rounded-md border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm font-semibold capitalize text-gray-900">{state}</p>
            {state === 'loading' ? <Skeleton className="mt-3 h-8 w-full" /> : null}
            {state === 'empty' ? (
              <p className="mt-3 text-sm text-gray-600">Empty state placeholder</p>
            ) : null}
            {state === 'error' ? (
              <ErrorState
                title="Error state placeholder"
                description="Read-only queries display recoverable errors in EF1B."
              />
            ) : null}
            {state === 'ready' ? (
              <p className="mt-3 text-sm text-gray-600">Ready state placeholder</p>
            ) : null}
          </div>
        ))}
      </div>
    </WorkspaceSection>
  );
}

export function WorkspaceFinancialAlerts({ data }: { readonly data: WorkspaceOptionalDataState }) {
  const alerts = [
    data.hasRelatedError ? 'Some related read-only records could not load.' : null,
    data.pfa ? `PFA status: ${getPfaStatusLabel(data.pfa.status)}` : 'No PFA context available.',
    'No financial rule engine is executed in this workspace.',
  ].filter(Boolean);

  return (
    <WorkspaceSection
      title="Financial Alerts"
      description="Read-only availability and status notices only."
    >
      <div className="space-y-2" role="status" aria-live="polite">
        {alerts.map((alert) => (
          <div
            key={alert}
            className="rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700"
          >
            {alert}
          </div>
        ))}
      </div>
    </WorkspaceSection>
  );
}

export function WorkspaceDataNotice({
  isLoading,
  isError,
}: {
  readonly isLoading: boolean;
  readonly isError: boolean;
}) {
  if (isLoading) {
    return (
      <WorkspaceSection
        title="Loading Workspace"
        description="Loading the existing patient financial account list."
      >
        <Skeleton className="h-16 w-full" />
      </WorkspaceSection>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Unable to load workspace context"
        description="The existing patient financial account search request failed. No fallback or mock data is used."
      />
    );
  }

  return null;
}
