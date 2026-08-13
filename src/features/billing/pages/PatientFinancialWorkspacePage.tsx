import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  WorkspaceDataNotice,
  WorkspaceEmptyState,
  WorkspaceJourneyProgress,
  WorkspaceTabs,
  WorkspaceVisualStates,
} from '../components/PatientFinancialWorkspace';
import {
  FinancialStatusRibbon,
  FinancialSummaryGrid,
  JourneyPanel,
  PatientContextCard,
  SmartActionBar,
  VisitSelector,
  WorkspaceHeader,
  WorkspaceLayout,
  WorkspaceLayoutConfigurationPanel,
  WorkspaceNavigator,
  RecentPatientsPanel,
  WorkspaceRightRail,
  WorkspaceShell,
  WorkspaceStickyTop,
} from '../components';
import {
  useInvoices,
  useLedgers,
  usePatientFinancialAccounts,
  usePendingCharges,
  usePayments,
  useReceipts,
  useRefunds,
} from '../hooks';
import type { PatientFinancialAccountDto, PendingChargeQueryParams } from '../types';
import { formatInvoiceCurrency, getPfaPatientName, getPfaStatusLabel } from '../utils';

export default function PatientFinancialWorkspacePage() {
  const [searchParams] = useSearchParams();
  const selectedIdentifier = searchParams.get('pfa') ?? searchParams.get('patient') ?? undefined;
  const pfaQuery = usePatientFinancialAccounts({ page: 0, size: 1, search: selectedIdentifier });
  const selectedPfa = pfaQuery.data?.content[0];

  if (pfaQuery.isLoading || pfaQuery.isError || !selectedPfa) {
    return (
      <WorkspaceShell>
        <WorkspaceHeader />
        <WorkspaceDataNotice isLoading={pfaQuery.isLoading} isError={pfaQuery.isError} />
        {!pfaQuery.isLoading && !pfaQuery.isError ? (
          <>
            <PatientContextCard context={{}} />
            <WorkspaceEmptyState />
            <WorkspaceJourneyProgress data={{}} />
            <FinancialSummaryGrid summary={{}} />
            <SmartActionBar />
            <WorkspaceTabs />
            <WorkspaceVisualStates />
          </>
        ) : null}
      </WorkspaceShell>
    );
  }

  return <PatientFinancialWorkspaceDataView pfa={selectedPfa} />;
}

function PatientFinancialWorkspaceDataView({ pfa }: { readonly pfa: PatientFinancialAccountDto }) {
  const [pendingChargeQuery, setPendingChargeQuery] = useState<Partial<PendingChargeQueryParams>>({
    groupBy: 'department',
    sortBy: 'date',
    sortDirection: 'desc',
    page: 0,
    pageSize: 20,
  });
  const invoicesQuery = useInvoices({ pfaId: pfa.id, page: 0, size: 5 });
  const paymentsQuery = usePayments({ pfaId: pfa.id, page: 0, size: 5 });
  const receiptsQuery = useReceipts({ page: 0, size: 5 });
  const refundsQuery = useRefunds({ page: 0, size: 5 });
  const ledgersQuery = useLedgers({ pfaId: pfa.id, page: 0, size: 5 });
  const pendingChargesQuery = usePendingCharges(pfa.pfaNumber || pfa.id, pendingChargeQuery);
  const workspaceContext = {
    patientName: getPfaPatientName(pfa),
    patientNumber: pfa.patient?.patientId ?? pfa.patientId,
    uhid: pfa.patient?.patientId ?? pfa.patientId,
    pfaNumber: pfa.pfaNumber,
    visitType: 'Visit data unavailable',
    admissionStatus: getPfaStatusLabel(pfa.status),
  };

  const data = {
    pfa,
    pendingCharges: pendingChargesQuery.data?.charges ?? [],
    pendingChargeGroups: pendingChargesQuery.data?.departmentGroups ?? [],
    pendingChargeSummary: pendingChargesQuery.data?.summary,
    pendingChargeMetadata: pendingChargesQuery.data?.metadata,
    pendingChargePagination: pendingChargesQuery.data?.pagination,
    pendingChargeQuery,
    onPendingChargeQueryChange: setPendingChargeQuery,
    invoices: invoicesQuery.data?.content ?? [],
    payments: paymentsQuery.data?.content ?? [],
    receipts: receiptsQuery.data?.content.filter((receipt) => receipt.pfaId === pfa.id) ?? [],
    refunds: refundsQuery.data?.content.filter((refund) => refund.pfaId === pfa.id) ?? [],
    ledgers: ledgersQuery.data?.content ?? [],
    invoiceCount: invoicesQuery.data?.totalElements,
    paymentCount: paymentsQuery.data?.totalElements,
    receiptCount: receiptsQuery.data?.content.filter((receipt) => receipt.pfaId === pfa.id).length,
    refundCount: refundsQuery.data?.content.filter((refund) => refund.pfaId === pfa.id).length,
    ledgerCount: ledgersQuery.data?.totalElements,
    isRelatedLoading:
      invoicesQuery.isLoading ||
      paymentsQuery.isLoading ||
      receiptsQuery.isLoading ||
      refundsQuery.isLoading ||
      ledgersQuery.isLoading ||
      pendingChargesQuery.isLoading,
    hasRelatedError:
      invoicesQuery.isError ||
      paymentsQuery.isError ||
      receiptsQuery.isError ||
      refundsQuery.isError ||
      ledgersQuery.isError ||
      pendingChargesQuery.isError,
    isPendingChargesLoading: pendingChargesQuery.isLoading,
    isPendingChargesRefreshing: pendingChargesQuery.isFetching && !pendingChargesQuery.isLoading,
    hasPendingChargesError: pendingChargesQuery.isError,
  };

  return (
    <WorkspaceShell>
      <WorkspaceHeader context={workspaceContext} />
      <WorkspaceLayoutConfigurationPanel />
      <WorkspaceLayout
        top={
          <WorkspaceStickyTop>
            <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_18rem]">
              <PatientContextCard context={workspaceContext} />
              <VisitSelector />
            </div>
            <FinancialStatusRibbon status={buildStatusRibbon(data)} />
            <FinancialSummaryGrid
              summary={{
                outstanding: formatInvoiceCurrency(pfa.outstandingAmount),
                pendingCharges:
                  typeof pendingChargesQuery.data?.summary.pendingAmount === 'number'
                    ? formatInvoiceCurrency(pendingChargesQuery.data.summary.pendingAmount)
                    : 'Not available',
                paid: paymentsQuery.data?.content[0]
                  ? formatInvoiceCurrency(paymentsQuery.data.content[0].amount)
                  : 'Not available',
                advance: formatInvoiceCurrency(pfa.advanceBalance),
                refund: refundsQuery.data?.content[0]
                  ? formatInvoiceCurrency(refundsQuery.data.content[0].amount)
                  : 'Not available',
                lastPayment: paymentsQuery.data?.content[0]?.paymentNumber ?? 'Not available',
              }}
            />
            <SmartActionBar />
            <WorkspaceNavigator />
          </WorkspaceStickyTop>
        }
        main={
          <>
            <JourneyPanel steps={buildJourneySteps(data)} />
            <WorkspaceJourneyProgress data={data} />
            <WorkspaceTabs data={data} />
          </>
        }
        rightRail={
          <div className="space-y-4">
            <RecentPatientsPanel context={workspaceContext} />
            <WorkspaceRightRail rail={buildRightRail(data)} />
          </div>
        }
      />
      <WorkspaceVisualStates />
    </WorkspaceShell>
  );
}

function buildStatusRibbon(data: {
  readonly pfa: PatientFinancialAccountDto;
  readonly invoiceCount?: number;
  readonly paymentCount?: number;
  readonly refundCount?: number;
  readonly pendingChargeSummary?: {
    readonly chargeCount: number;
    readonly pendingAmount: number | null;
  };
  readonly hasRelatedError?: boolean;
}) {
  const states = [getPfaStatusLabel(data.pfa.status)];

  if (data.pendingChargeSummary?.chargeCount) {
    states.push('Pending Charges');
  }
  if (data.pfa.advanceBalance > 0) {
    states.push('Advance Available');
  }
  if (data.refundCount) {
    states.push('Refund Pending');
  }
  if (data.paymentCount && data.invoiceCount) {
    states.push('Partially Paid');
  }

  return {
    states,
    financialHealth: deriveFinancialHealth(data),
  };
}

function deriveFinancialHealth(data: {
  readonly pfa: PatientFinancialAccountDto;
  readonly pendingChargeSummary?: {
    readonly chargeCount: number;
    readonly pendingAmount: number | null;
  };
  readonly hasRelatedError?: boolean;
}) {
  if (data.hasRelatedError) return 'Action Required';
  if (data.pendingChargeSummary?.chargeCount) return 'Attention Needed';
  if (data.pfa.status === 'CLOSED') return 'Healthy';
  if (data.pfa.outstandingAmount > 0) return 'Attention Needed';
  return 'Unknown';
}

function buildJourneySteps(data: {
  readonly pfa: PatientFinancialAccountDto;
  readonly invoiceCount?: number;
  readonly paymentCount?: number;
  readonly pendingChargeSummary?: {
    readonly chargeCount: number;
    readonly pendingAmount: number | null;
  };
  readonly pendingChargeGroups?: readonly { readonly key: string }[];
}) {
  const hasPendingCharges = Boolean(data.pendingChargeSummary?.chargeCount);
  const hasLabCharges = Boolean(
    data.pendingChargeGroups?.some((group) => group.key.toUpperCase().includes('LAB'))
  );
  const hasRadiologyCharges = Boolean(
    data.pendingChargeGroups?.some((group) => group.key.toUpperCase().includes('RADIOLOGY'))
  );
  const hasPharmacyCharges = Boolean(
    data.pendingChargeGroups?.some((group) => group.key.toUpperCase().includes('PHARM'))
  );

  return [
    { label: 'Registration', state: data.pfa ? 'Available' : 'Pending' },
    { label: 'Consultation', state: 'Pending' },
    { label: 'Lab', state: hasLabCharges ? 'Available' : 'Pending' },
    { label: 'Radiology', state: hasRadiologyCharges ? 'Available' : 'Pending' },
    { label: 'Pharmacy', state: hasPharmacyCharges ? 'Available' : 'Pending' },
    { label: 'Billing Review', state: hasPendingCharges ? 'Available' : 'Pending' },
    { label: 'Invoice', state: (data.invoiceCount ?? 0) > 0 ? 'Available' : 'Pending' },
    { label: 'Payment', state: (data.paymentCount ?? 0) > 0 ? 'Available' : 'Pending' },
    { label: 'Discharge', state: data.pfa.status === 'CLOSED' ? 'Available' : 'Pending' },
  ];
}

function buildRightRail(data: {
  readonly pfa: PatientFinancialAccountDto;
  readonly invoices?: readonly {
    readonly invoiceNumber: string;
    readonly outstandingAmount?: number;
  }[];
  readonly payments?: readonly { readonly paymentNumber: string }[];
  readonly receipts?: readonly { readonly receiptNumber: string }[];
  readonly refunds?: readonly { readonly refundNumber: string }[];
  readonly pendingChargeSummary?: {
    readonly chargeCount: number;
    readonly pendingAmount: number | null;
  };
  readonly hasRelatedError?: boolean;
}) {
  const alerts = [];
  if (data.hasRelatedError) {
    alerts.push('Some read-only financial records could not load');
  }
  if (data.pendingChargeSummary?.chargeCount) {
    alerts.push('Pending charges available');
  }
  if (data.pfa.status === 'CLOSED') {
    alerts.push('PFA closed');
  }

  const recentDocuments = [
    ...(data.invoices ?? []).map((invoice) => invoice.invoiceNumber),
    ...(data.receipts ?? []).map((receipt) => receipt.receiptNumber),
    ...(data.refunds ?? []).map((refund) => refund.refundNumber),
  ]
    .filter(Boolean)
    .slice(0, 5);

  return {
    alerts,
    nextBestAction: deriveNextBestAction(data),
    recentDocuments,
  };
}

function deriveNextBestAction(data: {
  readonly pfa: PatientFinancialAccountDto;
  readonly invoices?: readonly { readonly outstandingAmount?: number }[];
  readonly pendingChargeSummary?: {
    readonly chargeCount: number;
    readonly pendingAmount: number | null;
  };
}) {
  if (data.pendingChargeSummary?.chargeCount) return 'Review Pending Charges';
  if (
    data.invoices?.some(
      (invoice) => typeof invoice.outstandingAmount === 'number' && invoice.outstandingAmount > 0
    )
  ) {
    return 'Awaiting Payment';
  }
  if (data.pfa.status === 'CLOSED') return 'Discharge Ready';
  return 'No recommendation available.';
}
