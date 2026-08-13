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
import { searchInvoices, searchPayments } from '../api';
import { RefundRequestDialog } from '../components';
import {
  BILLING_ROUTES,
  REFUND_DEFAULT_SEARCH,
  REFUND_SORT_DIRECTIONS,
  REFUND_SORT_FIELDS,
  REFUND_STATUS,
} from '../constants';
import { useInvoiceNumberMap, usePfaNumberMap, useRefunds } from '../hooks';
import type {
  RefundResponseDto,
  RefundSortDirection,
  RefundSortField,
  RefundStatus,
} from '../types';
import {
  formatRefundCurrency,
  formatRefundDate,
  getRefundStatusLabel,
  getRefundStatusVariant,
} from '../utils';

const statusOptions = [
  { label: 'All statuses', value: '' },
  ...Object.values(REFUND_STATUS).map((status) => ({
    label: getRefundStatusLabel(status),
    value: status,
  })),
];

const sortOptions = [
  { label: 'Created Date', value: REFUND_SORT_FIELDS.CREATED_AT },
  { label: 'Last Updated', value: REFUND_SORT_FIELDS.UPDATED_AT },
  { label: 'Refund Number', value: REFUND_SORT_FIELDS.REFUND_NUMBER },
];

const directionOptions = [
  { label: 'Descending', value: REFUND_SORT_DIRECTIONS.DESC },
  { label: 'Ascending', value: REFUND_SORT_DIRECTIONS.ASC },
];

function toDateTimeFilter(value: string): string | undefined {
  return value ? new Date(value).toISOString() : undefined;
}

function summarizeReason(reason: string): string {
  return reason.length > 80 ? `${reason.slice(0, 77)}...` : reason;
}

export default function RefundsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const canRead = usePermission('billing.refund.read');
  const canCreate = usePermission('billing.refund.create');
  const [requestOpen, setRequestOpen] = useState(false);
  const initialSearch = searchParams.get('search') ?? '';
  const [draftSearch, setDraftSearch] = useState(initialSearch);
  const [draftPaymentNumber, setDraftPaymentNumber] = useState('');
  const [draftInvoiceNumber, setDraftInvoiceNumber] = useState('');
  const [draftCreatedFrom, setDraftCreatedFrom] = useState('');
  const [draftCreatedTo, setDraftCreatedTo] = useState('');
  const [search, setSearch] = useState(initialSearch);
  const [paymentId, setPaymentId] = useState('');
  const [invoiceId, setInvoiceId] = useState('');
  const [createdFrom, setCreatedFrom] = useState('');
  const [createdTo, setCreatedTo] = useState('');
  const [status, setStatus] = useState<RefundStatus | undefined>();
  const [sortBy, setSortBy] = useState<RefundSortField>(REFUND_DEFAULT_SEARCH.sortBy);
  const [sortDirection, setSortDirection] = useState<RefundSortDirection>(
    REFUND_DEFAULT_SEARCH.sortDirection
  );
  const [page, setPage] = useState<number>(REFUND_DEFAULT_SEARCH.page);
  const [size] = useState(REFUND_DEFAULT_SEARCH.size);
  const [filterError, setFilterError] = useState<string | undefined>();
  const [resolvingFilters, setResolvingFilters] = useState(false);

  const query = useRefunds({
    createdFrom: toDateTimeFilter(createdFrom),
    createdTo: toDateTimeFilter(createdTo),
    invoiceId,
    page,
    paymentId,
    search,
    size,
    sortBy,
    sortDirection,
    status,
  });

  const rows = query.data?.content ?? [];
  const pfaNumberMap = usePfaNumberMap(rows.map((row) => row.pfaId));
  const invoiceNumberMap = useInvoiceNumberMap(rows.map((row) => row.invoiceId ?? ''));
  const totalPages = query.data?.totalPages ?? 0;
  const currentPage = (query.data?.page ?? page) + 1;

  const submitSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResolvingFilters(true);
    setFilterError(undefined);
    let resolvedPaymentId = '';
    let resolvedInvoiceId = '';
    try {
      const paymentNumber = draftPaymentNumber.trim();
      if (paymentNumber) {
        const result = await searchPayments({
          page: 0,
          search: paymentNumber,
          size: 5,
          sortBy: 'createdAt',
          sortDirection: 'desc',
        });
        const payment = result.content.find(
          (item) => item.paymentNumber.toLowerCase() === paymentNumber.toLowerCase()
        );
        if (!payment) {
          setFilterError('No payment was found for that payment number.');
          return;
        }
        resolvedPaymentId = payment.id;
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
    setPaymentId(resolvedPaymentId);
    setInvoiceId(resolvedInvoiceId);
    setCreatedFrom(draftCreatedFrom);
    setCreatedTo(draftCreatedTo);
  };

  const resetFilters = () => {
    setDraftSearch('');
    setDraftPaymentNumber('');
    setDraftInvoiceNumber('');
    setDraftCreatedFrom('');
    setDraftCreatedTo('');
    setSearch('');
    setPaymentId('');
    setInvoiceId('');
    setFilterError(undefined);
    setCreatedFrom('');
    setCreatedTo('');
    setStatus(undefined);
    setSortBy(REFUND_DEFAULT_SEARCH.sortBy);
    setSortDirection(REFUND_DEFAULT_SEARCH.sortDirection);
    setPage(0);
  };

  return (
    <section className="space-y-6" aria-labelledby="refunds-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing</p>
          <h2 id="refunds-title" className="mt-1 text-2xl font-bold text-gray-900">
            Refunds
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-gray-600">
            Search, review and process refunds using business identifiers from the approved refund
            contract.
          </p>
        </div>
        {canCreate && (
          <Button
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setRequestOpen(true)}
          >
            Process Refund
          </Button>
        )}
      </div>

      <form
        className="grid gap-3 rounded-lg border border-gray-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-6"
        onSubmit={(event) => void submitSearch(event)}
        aria-label="Refund search"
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
          placeholder="Refund or payment number"
          maxLength={120}
        />
        <Input
          label="Payment Number"
          value={draftPaymentNumber}
          onChange={(event) => setDraftPaymentNumber(event.target.value)}
          placeholder="PAY2026000001"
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
            setStatus((event.target.value || undefined) as RefundStatus | undefined);
            setPage(0);
          }}
          options={statusOptions}
        />
        <Input
          label="Created From"
          type="datetime-local"
          value={draftCreatedFrom}
          onChange={(event) => setDraftCreatedFrom(event.target.value)}
        />
        <Input
          label="Created To"
          type="datetime-local"
          value={draftCreatedTo}
          onChange={(event) => setDraftCreatedTo(event.target.value)}
        />
        <Select
          label="Sort by"
          value={sortBy}
          onChange={(event) => {
            setSortBy(event.target.value as RefundSortField);
            setPage(0);
          }}
          options={sortOptions}
        />
        <div className="flex items-end gap-2 xl:col-span-5">
          <Select
            label="Direction"
            value={sortDirection}
            onChange={(event) => {
              setSortDirection(event.target.value as RefundSortDirection);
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
          aria-label="Refunds"
          data={rows}
          getRowKey={(row) => row.id}
          loading={query.isLoading}
          loadingContent={<Skeleton className="mx-auto h-8 w-48" />}
          emptyContent={
            <EmptyState
              title="No refunds found"
              description="No refunds matched the selected search and filters."
            />
          }
          errorContent={
            query.isError ? (
              <ErrorState
                title="Unable to load refunds"
                description={
                  query.error instanceof Error ? query.error.message : 'The request failed.'
                }
                onRetry={() => void query.refetch()}
              />
            ) : undefined
          }
          columns={[
            { id: 'refundNumber', header: 'Refund Number', cell: (row) => row.refundNumber },
            {
              id: 'status',
              header: 'Status',
              cell: (row) => (
                <Badge variant={getRefundStatusVariant(row.status)}>
                  {getRefundStatusLabel(row.status)}
                </Badge>
              ),
            },
            {
              id: 'paymentNumber',
              header: 'Payment Number',
              cell: (row) => row.payment.paymentNumber,
            },
            {
              id: 'invoiceNumber',
              header: 'Invoice Number',
              cell: (row) =>
                row.invoiceId
                  ? (invoiceNumberMap[row.invoiceId] ?? 'Loading invoice number...')
                  : 'N/A',
            },
            {
              id: 'pfaNumber',
              header: 'PFA Number',
              cell: (row) => pfaNumberMap[row.pfaId] ?? 'Loading PFA number...',
            },
            {
              id: 'amount',
              header: 'Refund Amount',
              cell: (row) => formatRefundCurrency(row.amount),
            },
            {
              id: 'createdAt',
              header: 'Refund Date',
              cell: (row) => formatRefundDate(row.createdAt),
            },
            { id: 'reason', header: 'Reason', cell: (row) => summarizeReason(row.reason) },
          ]}
          rowActions={(row: RefundResponseDto) =>
            canRead ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => navigate(BILLING_ROUTES.REFUND_DETAIL(row.id))}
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
      <RefundRequestDialog
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        onCreated={(refundId) => navigate(BILLING_ROUTES.REFUND_DETAIL(refundId))}
      />
    </section>
  );
}
