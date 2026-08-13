import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock3,
  FileText,
  FolderOpen,
  Landmark,
  ReceiptText,
  Search,
  UserRound,
} from 'lucide-react';
import { useDebouncedValue } from '../../../components/Common/useDebouncedValue';
import { Button, Card, CardBody } from '../../../components/shared';
import type { PatientDto } from '../../../types/api';
import { getCurrentHospitalId } from '../../../utils/hospitalManager';
import { BILLING_ROUTES } from '../constants';
import {
  useBillingPatientSearch,
  useInvoices,
  usePatientFinancialAccounts,
  useReceipts,
} from '../hooks';
import type { InvoiceResponseDto, PatientFinancialAccountDto, ReceiptResponseDto } from '../types';
import { getPfaPatientName, getPfaStatusLabel } from '../utils';
import type { WorkspaceDisplayContext } from './EnterpriseBillingWorkspaceLayout';

type SearchFilter = 'all' | 'patients' | 'visits' | 'financial' | 'documents';
type ResultGroup =
  'Patients' | 'Visits' | 'Financial Accounts' | 'Invoices' | 'Receipts' | 'Recent';

interface SearchResultItem {
  readonly id: string;
  readonly group: ResultGroup;
  readonly type: string;
  readonly businessIdentifier: string;
  readonly displayName: string;
  readonly status: string;
  readonly context: string;
  readonly target: string;
}

interface RecentPatient {
  readonly patientName: string;
  readonly patientNumber: string;
  readonly uhid: string;
  readonly pfaNumber: string;
  readonly visitNumber?: string;
  readonly openedAt: string;
}

interface GlobalSearchBarProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly currentContext?: WorkspaceDisplayContext;
}

const RECENT_PATIENTS_KEY = 'billing.workspace.recentPatients.v1';
const SEARCH_DEBOUNCE_MS = 300;
const MIN_SEARCH_LENGTH = 2;
const FILTERS: readonly { readonly key: SearchFilter; readonly label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'patients', label: 'Patients' },
  { key: 'visits', label: 'Visits' },
  { key: 'financial', label: 'Financial' },
  { key: 'documents', label: 'Documents' },
];

export function WorkspaceBreadcrumb({ context }: { readonly context?: WorkspaceDisplayContext }) {
  const patientName = context?.patientName?.trim();
  const visit = context?.visitNumber?.trim() || context?.visitType?.trim();
  const crumbs = ['Billing', 'Patient Financial Workspace', patientName, visit].filter(Boolean);

  return (
    <nav aria-label="Workspace breadcrumb" className="text-sm text-gray-600">
      <ol className="flex flex-wrap items-center gap-2">
        {crumbs.map((crumb, index) => (
          <li key={`${crumb}-${index}`} className="flex items-center gap-2">
            <span className={index === crumbs.length - 1 ? 'font-semibold text-gray-900' : ''}>
              {crumb}
            </span>
            {index < crumbs.length - 1 ? (
              <span aria-hidden="true" className="text-gray-400">
                &gt;
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function GlobalSearchBar({ open, onClose, currentContext }: GlobalSearchBarProps) {
  const dialogId = useId();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<SearchFilter>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  const hospitalId = getCurrentHospitalId() ?? '';
  const normalizedSearch = debouncedSearch.trim();
  const canSearch = normalizedSearch.length >= MIN_SEARCH_LENGTH;

  const patientQuery = useBillingPatientSearch({
    hospitalId,
    page: 0,
    search: normalizedSearch,
    size: 5,
    sort: ['firstName,asc'],
  });
  const pfaQuery = usePatientFinancialAccounts({
    page: 0,
    size: 5,
    search: canSearch ? normalizedSearch : undefined,
  });
  const invoiceQuery = useInvoices({
    page: 0,
    size: 5,
    search: canSearch ? normalizedSearch : undefined,
  });
  const receiptQuery = useReceipts({
    page: 0,
    size: 5,
    search: canSearch ? normalizedSearch : undefined,
  });
  const recentPatients = useRecentPatients();

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const results = useMemo(() => {
    if (!canSearch) {
      return recentPatients.map(recentPatientToResult);
    }

    const patientResults = (patientQuery.data?.content ?? []).map(patientToResult);
    const pfaResults = (pfaQuery.data?.content ?? []).map(pfaToResult);
    const invoiceResults = (invoiceQuery.data?.content ?? []).map(invoiceToResult);
    const receiptResults = (receiptQuery.data?.content ?? []).map(receiptToResult);
    const recentResults = recentPatients
      .filter((recent) => recentMatches(recent, normalizedSearch))
      .map(recentPatientToResult);

    return [
      ...patientResults,
      ...pfaResults,
      ...invoiceResults,
      ...receiptResults,
      ...recentResults,
    ];
  }, [
    canSearch,
    invoiceQuery.data?.content,
    normalizedSearch,
    patientQuery.data?.content,
    pfaQuery.data?.content,
    receiptQuery.data?.content,
    recentPatients,
  ]);

  const filteredResults = useMemo(
    () => results.filter((result) => filterResult(result, activeFilter)),
    [activeFilter, results]
  );
  const groupedResults = groupResults(filteredResults);
  const isLoading =
    canSearch &&
    (patientQuery.isFetching ||
      pfaQuery.isFetching ||
      invoiceQuery.isFetching ||
      receiptQuery.isFetching);
  const hasSearchError =
    canSearch &&
    (patientQuery.isError || pfaQuery.isError || invoiceQuery.isError || receiptQuery.isError);

  useEffect(() => {
    setActiveIndex(0);
  }, [activeFilter, normalizedSearch]);

  if (!open) return null;

  const openResult = (result: SearchResultItem) => {
    navigate(result.target);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-gray-900/40 px-4 pt-20"
      role="presentation"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${dialogId}-title`}
        className="w-full max-w-3xl rounded-lg bg-white p-4 shadow-xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 id={`${dialogId}-title`} className="text-base font-semibold text-gray-900">
              Enterprise Billing Search
            </h3>
            <p className="text-sm text-gray-600">
              Search existing backend records by business identifier or patient context.
            </p>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
        <label className="mt-4 block text-sm font-medium text-gray-700">
          Search
          <div className="mt-1 flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 focus-within:ring-2 focus-within:ring-blue-500">
            <Search className="h-4 w-4 text-gray-500" aria-hidden="true" />
            <input
              ref={inputRef}
              className="min-w-0 flex-1 text-sm outline-none"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') onClose();
                if (event.key === 'ArrowDown') {
                  event.preventDefault();
                  setActiveIndex((current) =>
                    Math.min(current + 1, Math.max(filteredResults.length - 1, 0))
                  );
                }
                if (event.key === 'ArrowUp') {
                  event.preventDefault();
                  setActiveIndex((current) => Math.max(current - 1, 0));
                }
                if (event.key === 'Enter' && filteredResults[activeIndex]) {
                  event.preventDefault();
                  openResult(filteredResults[activeIndex]);
                }
              }}
              placeholder="Patient name, UHID, patient number, PFA, invoice, receipt, visit number"
              aria-describedby={`${dialogId}-status`}
              aria-activedescendant={
                filteredResults[activeIndex] ? `${dialogId}-result-${activeIndex}` : undefined
              }
            />
            <kbd className="rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-xs text-gray-500">
              Esc
            </kbd>
          </div>
        </label>
        <div className="mt-3 flex flex-wrap gap-2" aria-label="Search filters">
          {FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                activeFilter === filter.key ? 'bg-blue-700 text-white' : 'bg-gray-100 text-gray-700'
              }`}
              onClick={() => setActiveFilter(filter.key)}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <p id={`${dialogId}-status`} className="mt-3 text-sm text-gray-600" aria-live="polite">
          {!hospitalId
            ? 'Hospital context is required for patient search. Other existing billing results remain available.'
            : !canSearch
              ? 'Type at least 2 characters or choose a recent patient.'
              : isLoading
                ? 'Searching existing billing records...'
                : hasSearchError
                  ? 'Some result groups could not be loaded with the current backend contracts.'
                  : `${filteredResults.length} result${filteredResults.length === 1 ? '' : 's'} available.`}
        </p>
        <SearchResultsPanel
          dialogId={dialogId}
          groupedResults={groupedResults}
          activeResult={filteredResults[activeIndex]}
          isLoading={isLoading}
          currentContext={currentContext}
          onOpen={openResult}
        />
      </div>
    </div>
  );
}

function SearchResultsPanel({
  activeResult,
  currentContext,
  dialogId,
  groupedResults,
  isLoading,
  onOpen,
}: {
  readonly activeResult?: SearchResultItem;
  readonly currentContext?: WorkspaceDisplayContext;
  readonly dialogId: string;
  readonly groupedResults: ReadonlyMap<ResultGroup, readonly SearchResultItem[]>;
  readonly isLoading: boolean;
  readonly onOpen: (result: SearchResultItem) => void;
}) {
  if (isLoading) {
    return (
      <div className="mt-4 rounded-md border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
        Loading search results...
      </div>
    );
  }

  if (!Array.from(groupedResults.values()).some((items) => items.length > 0)) {
    return (
      <div className="mt-4 rounded-md border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
        No results found from existing backend search contracts.
      </div>
    );
  }

  return (
    <div className="mt-4 max-h-[28rem] space-y-4 overflow-y-auto pr-1">
      {Array.from(groupedResults.entries()).map(([group, items]) => (
        <section key={group} aria-label={`${group} search results`}>
          <h4 className="mb-2 text-xs font-semibold uppercase text-gray-500">{group}</h4>
          <div className="space-y-2">
            {items.map((item, index) => (
              <SearchResultCard
                key={item.id}
                id={`${dialogId}-result-${index}`}
                result={item}
                active={activeResult?.id === item.id}
                onOpen={() => onOpen(item)}
              />
            ))}
          </div>
        </section>
      ))}
      {currentContext?.patientName ? (
        <p className="text-xs text-gray-500">
          Current workspace: {currentContext.patientName}{' '}
          {currentContext.pfaNumber ? `(${currentContext.pfaNumber})` : ''}
        </p>
      ) : null}
    </div>
  );
}

export function SearchResultCard({
  active,
  id,
  onOpen,
  result,
}: {
  readonly active: boolean;
  readonly id: string;
  readonly onOpen: () => void;
  readonly result: SearchResultItem;
}) {
  return (
    <button
      id={id}
      type="button"
      className={`w-full rounded-md border px-3 py-2 text-left transition ${
        active
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50'
      }`}
      onClick={onOpen}
      aria-label={`Open ${result.type} ${result.businessIdentifier}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <ResultIcon type={result.type} />
            <span className="font-semibold text-gray-900">{result.businessIdentifier}</span>
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">
              {result.type}
            </span>
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
              {result.status}
            </span>
          </div>
          <p className="mt-1 text-sm text-gray-800">{result.displayName}</p>
          <p className="mt-0.5 text-xs text-gray-500">{result.context}</p>
        </div>
        <span className="shrink-0 text-xs font-semibold text-blue-700">Open</span>
      </div>
    </button>
  );
}

export function RecentPatientsPanel({ context }: { readonly context?: WorkspaceDisplayContext }) {
  const recentPatients = useRecentPatients(context);

  return (
    <Card shadow className="bg-white">
      <CardBody>
        <div className="flex items-center gap-2">
          <Clock3 className="h-5 w-5 text-blue-700" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-gray-900">Recent Patients</h3>
        </div>
        {recentPatients.length ? (
          <div className="mt-3 space-y-2 text-sm">
            {recentPatients.slice(0, 5).map((patient) => (
              <p key={`${patient.patientNumber}-${patient.pfaNumber}`} className="text-gray-600">
                <span className="font-medium text-gray-900">{patient.patientName}</span> ·{' '}
                {patient.uhid} · {patient.pfaNumber}
              </p>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-gray-600">
            Recent patient workspaces appear after a workspace is opened.
          </p>
        )}
      </CardBody>
    </Card>
  );
}

export function WorkspaceNavigator() {
  const shortcuts = [
    ['Overview', 'enterprise-workspace-main'],
    ['Charge Review', 'workspace-charge-review'],
    ['Documents', 'workspace-documents'],
    ['Timeline', 'workspace-timeline'],
    ['History', 'workspace-history'],
    ['Audit', 'workspace-audit'],
  ] as const;

  return (
    <nav
      aria-label="Workspace quick navigation"
      className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm"
    >
      <div className="flex flex-wrap gap-2">
        {shortcuts.map(([label, target]) => (
          <button
            key={label}
            type="button"
            className="rounded-md border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm font-medium text-gray-700 hover:border-blue-300 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onClick={() =>
              document
                .getElementById(target)
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
          >
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}

export interface WorkspaceVisitOption {
  readonly visitNumber: string;
  readonly label: string;
  readonly status?: string;
}

export function WorkspaceVisitSelector({
  visits,
}: {
  readonly visits?: readonly WorkspaceVisitOption[];
}) {
  const availableVisits = visits ?? [];

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
      <label className="text-sm font-medium text-gray-700">
        Visit Selector
        <select
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
          aria-label="Select patient visit"
          disabled={availableVisits.length < 2}
        >
          {availableVisits.length ? (
            availableVisits.map((visit) => (
              <option key={visit.visitNumber} value={visit.visitNumber}>
                {visit.label}
                {visit.status ? ` · ${visit.status}` : ''}
              </option>
            ))
          ) : (
            <option>Visit data unavailable</option>
          )}
        </select>
      </label>
      <p className="mt-2 text-xs text-gray-500">
        {availableVisits.length < 2
          ? 'Multiple visits are not available from the current backend context.'
          : 'Switches only between existing visit context.'}
      </p>
    </div>
  );
}

function useRecentPatients(context?: WorkspaceDisplayContext): readonly RecentPatient[] {
  const [recentPatients, setRecentPatients] = useState<readonly RecentPatient[]>(() =>
    readRecentPatients()
  );

  useEffect(() => {
    if (!context?.patientName || !context.patientNumber || !context.pfaNumber) return;
    const nextPatient: RecentPatient = {
      patientName: context.patientName,
      patientNumber: context.patientNumber,
      uhid: context.uhid ?? context.patientNumber,
      pfaNumber: context.pfaNumber,
      visitNumber: context.visitNumber,
      openedAt: new Date().toISOString(),
    };
    setRecentPatients((current) => {
      const next = [
        nextPatient,
        ...current.filter((item) => item.pfaNumber !== nextPatient.pfaNumber),
      ].slice(0, 10);
      writeRecentPatients(next);
      return next;
    });
  }, [
    context?.patientName,
    context?.patientNumber,
    context?.pfaNumber,
    context?.uhid,
    context?.visitNumber,
  ]);

  return recentPatients;
}

function readRecentPatients(): readonly RecentPatient[] {
  try {
    const raw = window.localStorage.getItem(RECENT_PATIENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecentPatient[];
    return Array.isArray(parsed) ? parsed.slice(0, 10) : [];
  } catch {
    return [];
  }
}

function writeRecentPatients(recentPatients: readonly RecentPatient[]) {
  try {
    window.localStorage.setItem(RECENT_PATIENTS_KEY, JSON.stringify(recentPatients));
  } catch {
    // Recent patients are best-effort frontend-only state.
  }
}

function patientToResult(patient: PatientDto): SearchResultItem {
  const patientName = `${patient.firstName} ${patient.lastName}`.trim() || patient.patientId;
  return {
    id: `patient-${patient.patientId}`,
    group: 'Patients',
    type: 'Patient',
    businessIdentifier: patient.patientId,
    displayName: patientName,
    status: patient.status || 'Available',
    context: patient.phone ? `Mobile ${patient.phone}` : 'Patient record',
    target: `${BILLING_ROUTES.WORKSPACE}?patient=${encodeURIComponent(patient.patientId)}`,
  };
}

function pfaToResult(pfa: PatientFinancialAccountDto): SearchResultItem {
  return {
    id: `pfa-${pfa.pfaNumber}`,
    group: 'Financial Accounts',
    type: 'PFA',
    businessIdentifier: pfa.pfaNumber,
    displayName: getPfaPatientName(pfa),
    status: getPfaStatusLabel(pfa.status),
    context: `Patient ${pfa.patient?.patientId ?? pfa.patientId}`,
    target: `${BILLING_ROUTES.WORKSPACE}?pfa=${encodeURIComponent(pfa.pfaNumber)}`,
  };
}

function invoiceToResult(invoice: InvoiceResponseDto): SearchResultItem {
  const patientName = invoice.patient
    ? `${invoice.patient.firstName} ${invoice.patient.lastName}`.trim()
    : invoice.patientId;
  return {
    id: `invoice-${invoice.invoiceNumber}`,
    group: 'Invoices',
    type: 'Invoice',
    businessIdentifier: invoice.invoiceNumber,
    displayName: patientName || 'Invoice',
    status: invoice.status,
    context: `Outstanding ${invoice.outstandingAmount}`,
    target: BILLING_ROUTES.INVOICE_DETAIL(invoice.invoiceNumber),
  };
}

function receiptToResult(receipt: ReceiptResponseDto): SearchResultItem {
  return {
    id: `receipt-${receipt.receiptNumber}`,
    group: 'Receipts',
    type: 'Receipt',
    businessIdentifier: receipt.receiptNumber,
    displayName: receipt.payment.paymentNumber,
    status: receipt.status,
    context: `Amount ${receipt.receiptAmount}`,
    target: BILLING_ROUTES.RECEIPT_DETAIL(receipt.id),
  };
}

function recentPatientToResult(recent: RecentPatient): SearchResultItem {
  return {
    id: `recent-${recent.pfaNumber}`,
    group: 'Recent',
    type: 'Recent Patient',
    businessIdentifier: recent.pfaNumber,
    displayName: recent.patientName,
    status: 'Recent',
    context: `${recent.uhid}${recent.visitNumber ? ` · ${recent.visitNumber}` : ''} · Last opened ${formatRecentDate(recent.openedAt)}`,
    target: `${BILLING_ROUTES.WORKSPACE}?pfa=${encodeURIComponent(recent.pfaNumber)}`,
  };
}

function filterResult(result: SearchResultItem, filter: SearchFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'patients') return result.group === 'Patients' || result.group === 'Recent';
  if (filter === 'visits') return result.group === 'Visits';
  if (filter === 'financial') return result.group === 'Financial Accounts';
  return result.group === 'Invoices' || result.group === 'Receipts';
}

function groupResults(
  results: readonly SearchResultItem[]
): ReadonlyMap<ResultGroup, readonly SearchResultItem[]> {
  const groups = new Map<ResultGroup, SearchResultItem[]>();
  results.forEach((result) => {
    groups.set(result.group, [...(groups.get(result.group) ?? []), result]);
  });
  return groups;
}

function recentMatches(recent: RecentPatient, search: string): boolean {
  const haystack = [
    recent.patientName,
    recent.patientNumber,
    recent.uhid,
    recent.pfaNumber,
    recent.visitNumber,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return haystack.includes(search.toLowerCase());
}

function formatRecentDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'recently';
  return date.toLocaleDateString();
}

function ResultIcon({ type }: { readonly type: string }) {
  if (type === 'Patient' || type === 'Recent Patient')
    return <UserRound className="h-4 w-4 text-blue-700" aria-hidden="true" />;
  if (type === 'PFA') return <Landmark className="h-4 w-4 text-blue-700" aria-hidden="true" />;
  if (type === 'Invoice') return <FileText className="h-4 w-4 text-blue-700" aria-hidden="true" />;
  if (type === 'Receipt')
    return <ReceiptText className="h-4 w-4 text-blue-700" aria-hidden="true" />;
  return <FolderOpen className="h-4 w-4 text-blue-700" aria-hidden="true" />;
}
