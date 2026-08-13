import type { FormEvent } from 'react';
import { useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Select,
  Skeleton,
} from '../../../components/shared';
import { usePermission } from '../../../hooks/usePermission';
import { normalizeApiError } from '../../../services/apiError';
import type { PatientDto } from '../../../types/api';
import { getCurrentHospitalId } from '../../../utils/hospitalManager';
import { searchPatientFinancialAccounts } from '../api';
import { PatientSearchDialog } from '../components';
import {
  BILLING_ROUTES,
  INVOICE_DEFAULT_SEARCH,
  INVOICE_SORT_DIRECTIONS,
  INVOICE_SORT_FIELDS,
  INVOICE_STATUS,
} from '../constants';
import { useInvoices } from '../hooks';
import type {
  InvoiceResponseDto,
  InvoiceSortDirection,
  InvoiceSortField,
  InvoiceStatus,
} from '../types';
import {
  formatInvoiceCurrency,
  formatInvoiceDate,
  getInvoicePatientName,
  getInvoiceStatusLabel,
  getInvoiceStatusVariant,
} from '../utils';

const statusOptions = [
  { label: 'All statuses', value: '' },
  { label: 'Draft', value: INVOICE_STATUS.DRAFT },
  { label: 'Pending', value: INVOICE_STATUS.PENDING },
  { label: 'Partially Paid', value: INVOICE_STATUS.PARTIALLY_PAID },
  { label: 'Paid', value: INVOICE_STATUS.PAID },
  { label: 'Cancelled', value: INVOICE_STATUS.CANCELLED },
  { label: 'Partially Refunded', value: INVOICE_STATUS.PARTIALLY_REFUNDED },
  { label: 'Refunded', value: INVOICE_STATUS.REFUNDED },
] as const;

const sortOptions = [
  { label: 'Created Date', value: INVOICE_SORT_FIELDS.CREATED_AT },
  { label: 'Last Updated', value: INVOICE_SORT_FIELDS.UPDATED_AT },
  { label: 'Invoice Date', value: INVOICE_SORT_FIELDS.INVOICE_DATE },
  { label: 'Invoice Number', value: INVOICE_SORT_FIELDS.INVOICE_NUMBER },
] as const;

const directionOptions = [
  { label: 'Descending', value: INVOICE_SORT_DIRECTIONS.DESC },
  { label: 'Ascending', value: INVOICE_SORT_DIRECTIONS.ASC },
] as const;

function toDateTimeFilter(value: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString();
}

export default function InvoicesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const canReadInvoice = usePermission('billing.invoice.read');
  const initialSearch = searchParams.get('search') ?? '';
  const initialStatus = (searchParams.get('status') || undefined) as InvoiceStatus | undefined;
  const [draftSearch, setDraftSearch] = useState(initialSearch);
  const [draftPatient, setDraftPatient] = useState<PatientDto | null>(null);
  const [draftPfaNumber, setDraftPfaNumber] = useState('');
  const [patientSearchOpen, setPatientSearchOpen] = useState(false);
  const [draftDateFrom, setDraftDateFrom] = useState('');
  const [draftDateTo, setDraftDateTo] = useState('');
  const [search, setSearch] = useState(initialSearch);
  const [patientId, setPatientId] = useState('');
  const [pfaId, setPfaId] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [status, setStatus] = useState<InvoiceStatus | undefined>(initialStatus);
  const [sortBy, setSortBy] = useState<InvoiceSortField>(INVOICE_DEFAULT_SEARCH.sortBy);
  const [sortDirection, setSortDirection] = useState<InvoiceSortDirection>(
    INVOICE_DEFAULT_SEARCH.sortDirection
  );
  const [page, setPage] = useState<number>(INVOICE_DEFAULT_SEARCH.page);
  const [size] = useState(INVOICE_DEFAULT_SEARCH.size);
  const [filterError, setFilterError] = useState<string | undefined>();
  const [resolvingFilters, setResolvingFilters] = useState(false);
  const hospitalId = getCurrentHospitalId() ?? '';

  const query = useInvoices({
    dateFrom: toDateTimeFilter(dateFrom),
    dateTo: toDateTimeFilter(dateTo),
    page,
    patientId,
    pfaId,
    search,
    size,
    sortBy,
    sortDirection,
    status,
  });

  const submitSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResolvingFilters(true);
    setFilterError(undefined);
    let resolvedPfaId = '';
    try {
      const pfaNumber = draftPfaNumber.trim();
      if (pfaNumber) {
        const result = await searchPatientFinancialAccounts({
          page: 0,
          search: pfaNumber,
          size: 5,
          sortBy: 'createdAt',
          sortDirection: 'desc',
        });
        const account = result.content.find(
          (item) => item.pfaNumber.toLowerCase() === pfaNumber.toLowerCase()
        );
        if (!account) {
          setFilterError('No Patient Financial Account was found for that PFA number.');
          return;
        }
        resolvedPfaId = account.id;
      }
    } catch (error) {
      setFilterError(normalizeApiError(error).message);
      return;
    } finally {
      setResolvingFilters(false);
    }
    setPage(0);
    setSearch(draftSearch);
    setPatientId(draftPatient?.id ?? '');
    setPfaId(resolvedPfaId);
    setDateFrom(draftDateFrom);
    setDateTo(draftDateTo);
  };

  const resetFilters = () => {
    setDraftSearch('');
    setDraftPatient(null);
    setDraftPfaNumber('');
    setDraftDateFrom('');
    setDraftDateTo('');
    setSearch('');
    setPatientId('');
    setPfaId('');
    setFilterError(undefined);
    setDateFrom('');
    setDateTo('');
    setStatus(undefined);
    setSortBy(INVOICE_DEFAULT_SEARCH.sortBy);
    setSortDirection(INVOICE_DEFAULT_SEARCH.sortDirection);
    setPage(0);
  };

  const rows = query.data?.content ?? [];
  const totalPages = query.data?.totalPages ?? 0;
  const currentPage = (query.data?.page ?? page) + 1;

  return (
    <section className="space-y-6" aria-labelledby="invoices-title">
      <div>
        <p className="text-sm font-medium text-blue-700">Billing</p>
        <h2 id="invoices-title" className="mt-1 text-2xl font-bold text-gray-900">
          Invoices
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-gray-600">
          Search and review hospital-scoped invoices using the frozen Sprint 4 backend contract.
        </p>
      </div>

      <form
        className="grid gap-3 rounded-lg border border-gray-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-6"
        onSubmit={(event) => void submitSearch(event)}
        aria-label="Invoice search"
      >
        {filterError && (
          <div
            className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 sm:col-span-2 xl:col-span-6"
            role="alert"
          >
            {filterError}
          </div>
        )}
        <Input
          label="Search"
          value={draftSearch}
          onChange={(event) => setDraftSearch(event.target.value)}
          placeholder="Invoice number or patient"
          maxLength={120}
        />
        <div className="space-y-1">
          <span className="block text-sm font-medium text-gray-700">Patient</span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant={draftPatient ? 'secondary' : 'outline'}
              onClick={() => setPatientSearchOpen(true)}
              leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            >
              {draftPatient ? 'Change Patient' : 'Search Patient'}
            </Button>
            {draftPatient && (
              <Button type="button" variant="ghost" onClick={() => setDraftPatient(null)}>
                Clear
              </Button>
            )}
          </div>
          <p className="text-xs text-gray-500">
            {draftPatient
              ? `${draftPatient.patientId} - ${`${draftPatient.firstName} ${draftPatient.lastName}`.trim()}`
              : 'Filter by patient number, UHID, name, or mobile.'}
          </p>
        </div>
        <Input
          label="PFA Number"
          value={draftPfaNumber}
          onChange={(event) => setDraftPfaNumber(event.target.value)}
          placeholder="PFA2026000001"
        />
        <Select
          label="Status"
          value={status ?? ''}
          onChange={(event) => {
            setStatus((event.target.value || undefined) as InvoiceStatus | undefined);
            setPage(0);
          }}
          options={statusOptions}
        />
        <Input
          label="From"
          type="datetime-local"
          value={draftDateFrom}
          onChange={(event) => setDraftDateFrom(event.target.value)}
        />
        <Input
          label="To"
          type="datetime-local"
          value={draftDateTo}
          onChange={(event) => setDraftDateTo(event.target.value)}
        />
        <Select
          label="Sort by"
          value={sortBy}
          onChange={(event) => {
            setSortBy(event.target.value as InvoiceSortField);
            setPage(0);
          }}
          options={sortOptions}
        />
        <div className="flex items-end gap-2 xl:col-span-5">
          <Select
            label="Direction"
            value={sortDirection}
            onChange={(event) => {
              setSortDirection(event.target.value as InvoiceSortDirection);
              setPage(0);
            }}
            options={directionOptions}
          />
          <Button
            type="submit"
            loading={resolvingFilters}
            leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
          >
            Search
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={resetFilters}
            disabled={resolvingFilters}
            leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
          >
            Reset
          </Button>
        </div>
      </form>

      <div className="rounded-lg border border-gray-200 bg-white">
        <DataTable
          aria-label="Invoices"
          data={rows}
          getRowKey={(row) => row.id}
          loading={query.isLoading}
          loadingContent={<Skeleton className="mx-auto h-8 w-48" />}
          emptyContent={
            <EmptyState
              title="No invoices found"
              description="No invoices matched the selected search and filters."
            />
          }
          errorContent={
            query.isError ? (
              <ErrorState
                title="Unable to load invoices"
                description={
                  query.error instanceof Error ? query.error.message : 'The request failed.'
                }
                onRetry={() => void query.refetch()}
              />
            ) : undefined
          }
          columns={[
            { id: 'invoiceNumber', header: 'Invoice Number', cell: (row) => row.invoiceNumber },
            { id: 'patient', header: 'Patient', cell: (row) => getInvoicePatientName(row) },
            {
              id: 'status',
              header: 'Status',
              cell: (row) => (
                <Badge variant={getInvoiceStatusVariant(row.status)}>
                  {getInvoiceStatusLabel(row.status)}
                </Badge>
              ),
            },
            {
              id: 'invoiceDate',
              header: 'Invoice Date',
              cell: (row) => formatInvoiceDate(row.invoiceDate),
            },
            {
              id: 'netPayable',
              header: 'Net Payable',
              cell: (row) => formatInvoiceCurrency(row.netPayableAmount),
            },
            {
              id: 'outstanding',
              header: 'Outstanding',
              cell: (row) => formatInvoiceCurrency(row.outstandingAmount),
            },
            {
              id: 'updatedAt',
              header: 'Updated Date',
              cell: (row) => formatInvoiceDate(row.updatedAt),
            },
          ]}
          rowActions={(row: InvoiceResponseDto) =>
            canReadInvoice ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => navigate(BILLING_ROUTES.INVOICE_DETAIL(row.invoiceNumber))}
                leftIcon={<Eye className="h-4 w-4" aria-hidden="true" />}
              >
                View
              </Button>
            ) : null
          }
        />
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        disabled={query.isFetching}
        onPageChange={(nextPage) => setPage(Math.max(0, nextPage - 1))}
      />
      {patientSearchOpen && (
        <PatientSearchDialog
          hospitalId={hospitalId}
          onClose={() => setPatientSearchOpen(false)}
          onSelect={setDraftPatient}
          open={patientSearchOpen}
        />
      )}
    </section>
  );
}
