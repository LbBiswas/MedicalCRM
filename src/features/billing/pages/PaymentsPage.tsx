import type { FormEvent } from 'react';
import { useState } from 'react';
import { Eye, Plus, Search, X } from 'lucide-react';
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
import { searchInvoices, searchPatientFinancialAccounts } from '../api';
import {
  BILLING_ROUTES,
  PAYMENT_DEFAULT_SEARCH,
  PAYMENT_METHOD,
  PAYMENT_SORT_DIRECTIONS,
  PAYMENT_SORT_FIELDS,
  PAYMENT_STATUS,
} from '../constants';
import { PaymentCreateDialog } from '../components';
import { usePayments } from '../hooks';
import type {
  PaymentMethod,
  PaymentResponseDto,
  PaymentSortDirection,
  PaymentSortField,
  PaymentStatus,
} from '../types';
import {
  formatPaymentCurrency,
  formatPaymentDate,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  getPaymentStatusVariant,
} from '../utils';

const statusOptions = [
  { label: 'All statuses', value: '' },
  ...Object.values(PAYMENT_STATUS).map((status) => ({
    label: getPaymentStatusLabel(status),
    value: status,
  })),
];

const methodOptions = [
  { label: 'All methods', value: '' },
  ...Object.values(PAYMENT_METHOD).map((method) => ({
    label: getPaymentMethodLabel(method),
    value: method,
  })),
];

const sortOptions = [
  { label: 'Created Date', value: PAYMENT_SORT_FIELDS.CREATED_AT },
  { label: 'Last Updated', value: PAYMENT_SORT_FIELDS.UPDATED_AT },
  { label: 'Payment Date', value: PAYMENT_SORT_FIELDS.PAYMENT_DATE },
  { label: 'Payment Number', value: PAYMENT_SORT_FIELDS.PAYMENT_NUMBER },
];

const directionOptions = [
  { label: 'Descending', value: PAYMENT_SORT_DIRECTIONS.DESC },
  { label: 'Ascending', value: PAYMENT_SORT_DIRECTIONS.ASC },
];

function toDateTimeFilter(value: string): string | undefined {
  return value ? new Date(value).toISOString() : undefined;
}

export default function PaymentsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const canRead = usePermission('billing.payment.read');
  const canCreate = usePermission('billing.payment.create');
  const [createOpen, setCreateOpen] = useState(false);
  const initialSearch = searchParams.get('search') ?? '';
  const [draftSearch, setDraftSearch] = useState(initialSearch);
  const [draftPfaNumber, setDraftPfaNumber] = useState('');
  const [draftInvoiceNumber, setDraftInvoiceNumber] = useState('');
  const [draftDateFrom, setDraftDateFrom] = useState('');
  const [draftDateTo, setDraftDateTo] = useState('');
  const [search, setSearch] = useState(initialSearch);
  const [pfaId, setPfaId] = useState('');
  const [invoiceId, setInvoiceId] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [status, setStatus] = useState<PaymentStatus | undefined>();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | undefined>();
  const [sortBy, setSortBy] = useState<PaymentSortField>(PAYMENT_DEFAULT_SEARCH.sortBy);
  const [sortDirection, setSortDirection] = useState<PaymentSortDirection>(
    PAYMENT_DEFAULT_SEARCH.sortDirection
  );
  const [page, setPage] = useState<number>(PAYMENT_DEFAULT_SEARCH.page);
  const [size] = useState(PAYMENT_DEFAULT_SEARCH.size);
  const [filterError, setFilterError] = useState<string | undefined>();
  const [resolvingFilters, setResolvingFilters] = useState(false);

  const query = usePayments({
    dateFrom: toDateTimeFilter(dateFrom),
    dateTo: toDateTimeFilter(dateTo),
    invoiceId,
    page,
    paymentMethod,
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
    let resolvedInvoiceId = '';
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

      const invoiceNumber = draftInvoiceNumber.trim();
      if (invoiceNumber) {
        const result = await searchInvoices({
          page: 0,
          search: invoiceNumber,
          size: 5,
          sortBy: 'createdAt',
          sortDirection: 'desc',
        });
        const invoice = result.content.find(
          (item) => item.invoiceNumber.toLowerCase() === invoiceNumber.toLowerCase()
        );
        if (!invoice) {
          setFilterError('No invoice was found for that invoice number.');
          return;
        }
        resolvedInvoiceId = invoice.id;
      }
    } catch (error) {
      setFilterError(normalizeApiError(error).message);
      return;
    } finally {
      setResolvingFilters(false);
    }
    setPage(0);
    setSearch(draftSearch);
    setPfaId(resolvedPfaId);
    setInvoiceId(resolvedInvoiceId);
    setDateFrom(draftDateFrom);
    setDateTo(draftDateTo);
  };

  const resetFilters = () => {
    setDraftSearch('');
    setDraftPfaNumber('');
    setDraftInvoiceNumber('');
    setDraftDateFrom('');
    setDraftDateTo('');
    setSearch('');
    setPfaId('');
    setInvoiceId('');
    setFilterError(undefined);
    setDateFrom('');
    setDateTo('');
    setStatus(undefined);
    setPaymentMethod(undefined);
    setSortBy(PAYMENT_DEFAULT_SEARCH.sortBy);
    setSortDirection(PAYMENT_DEFAULT_SEARCH.sortDirection);
    setPage(0);
  };

  const rows = query.data?.content ?? [];
  const totalPages = query.data?.totalPages ?? 0;
  const currentPage = (query.data?.page ?? page) + 1;

  return (
    <section className="space-y-6" aria-labelledby="payments-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing</p>
          <h2 id="payments-title" className="mt-1 text-2xl font-bold text-gray-900">
            Payments
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-gray-600">
            Search, review and collect payments using business identifiers from the approved payment
            contract.
          </p>
        </div>
        {canCreate && (
          <Button
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setCreateOpen(true)}
          >
            Create Payment
          </Button>
        )}
      </div>

      <form
        className="grid gap-3 rounded-lg border border-gray-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-6"
        onSubmit={(event) => void submitSearch(event)}
        aria-label="Payment search"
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
          placeholder="Payment number or reference"
          maxLength={120}
        />
        <Input
          label="PFA Number"
          value={draftPfaNumber}
          onChange={(event) => setDraftPfaNumber(event.target.value)}
          placeholder="PFA2026000001"
        />
        <Input
          label="Invoice Number"
          value={draftInvoiceNumber}
          onChange={(event) => setDraftInvoiceNumber(event.target.value)}
          placeholder="INV2026000001"
        />
        <Select
          label="Status"
          value={status ?? ''}
          onChange={(event) => {
            setStatus((event.target.value || undefined) as PaymentStatus | undefined);
            setPage(0);
          }}
          options={statusOptions}
        />
        <Select
          label="Method"
          value={paymentMethod ?? ''}
          onChange={(event) => {
            setPaymentMethod((event.target.value || undefined) as PaymentMethod | undefined);
            setPage(0);
          }}
          options={methodOptions}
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
            setSortBy(event.target.value as PaymentSortField);
            setPage(0);
          }}
          options={sortOptions}
        />
        <div className="flex items-end gap-2 xl:col-span-4">
          <Select
            label="Direction"
            value={sortDirection}
            onChange={(event) => {
              setSortDirection(event.target.value as PaymentSortDirection);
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
          aria-label="Payments"
          data={rows}
          getRowKey={(row) => row.id}
          loading={query.isLoading}
          loadingContent={<Skeleton className="mx-auto h-8 w-48" />}
          emptyContent={
            <EmptyState
              title="No payments found"
              description="No payments matched the selected search and filters."
            />
          }
          errorContent={
            query.isError ? (
              <ErrorState
                title="Unable to load payments"
                description={
                  query.error instanceof Error ? query.error.message : 'The request failed.'
                }
                onRetry={() => void query.refetch()}
              />
            ) : undefined
          }
          columns={[
            { id: 'paymentNumber', header: 'Payment Number', cell: (row) => row.paymentNumber },
            {
              id: 'status',
              header: 'Status',
              cell: (row) => (
                <Badge variant={getPaymentStatusVariant(row.status)}>
                  {getPaymentStatusLabel(row.status)}
                </Badge>
              ),
            },
            {
              id: 'method',
              header: 'Method',
              cell: (row) => getPaymentMethodLabel(row.paymentMethod),
            },
            {
              id: 'amount',
              header: 'Amount',
              cell: (row) => formatPaymentCurrency(row.amount, row.currencyCode),
            },
            {
              id: 'available',
              header: 'Available',
              cell: (row) => formatPaymentCurrency(row.availableAllocationAmount, row.currencyCode),
            },
            {
              id: 'reference',
              header: 'Reference Number',
              cell: (row) => row.externalReference ?? 'N/A',
            },
            {
              id: 'paymentDate',
              header: 'Payment Date',
              cell: (row) => formatPaymentDate(row.paymentDate),
            },
            { id: 'updatedAt', header: 'Updated', cell: (row) => formatPaymentDate(row.updatedAt) },
          ]}
          rowActions={(row: PaymentResponseDto) =>
            canRead ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => navigate(BILLING_ROUTES.PAYMENT_DETAIL(row.id))}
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
      <PaymentCreateDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(paymentId) => navigate(BILLING_ROUTES.PAYMENT_DETAIL(paymentId))}
      />
    </section>
  );
}
