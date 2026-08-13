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
import { searchInvoices, searchPayments } from '../api';
import {
  BILLING_ROUTES,
  RECEIPT_DEFAULT_SEARCH,
  RECEIPT_SORT_DIRECTIONS,
  RECEIPT_SORT_FIELDS,
  RECEIPT_STATUS,
} from '../constants';
import {
  useAllocationNumberMap,
  useInvoiceNumberMap,
  usePfaNumberMap,
  useReceipts,
} from '../hooks';
import type {
  ReceiptResponseDto,
  ReceiptSortDirection,
  ReceiptSortField,
  ReceiptStatus,
} from '../types';
import {
  formatReceiptCurrency,
  formatReceiptDate,
  getReceiptStatusLabel,
  getReceiptStatusVariant,
} from '../utils';

const statusOptions = [
  { label: 'All statuses', value: '' },
  ...Object.values(RECEIPT_STATUS).map((status) => ({
    label: getReceiptStatusLabel(status),
    value: status,
  })),
];

const sortOptions = [
  { label: 'Created Date', value: RECEIPT_SORT_FIELDS.CREATED_AT },
  { label: 'Issued Date', value: RECEIPT_SORT_FIELDS.ISSUED_AT },
  { label: 'Receipt Number', value: RECEIPT_SORT_FIELDS.RECEIPT_NUMBER },
];

const directionOptions = [
  { label: 'Descending', value: RECEIPT_SORT_DIRECTIONS.DESC },
  { label: 'Ascending', value: RECEIPT_SORT_DIRECTIONS.ASC },
];

function toDateTimeFilter(value: string): string | undefined {
  return value ? new Date(value).toISOString() : undefined;
}

export default function ReceiptsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const canRead = usePermission('billing.receipt.read');
  const initialSearch = searchParams.get('search') ?? '';
  const [draftSearch, setDraftSearch] = useState(initialSearch);
  const [draftPaymentNumber, setDraftPaymentNumber] = useState('');
  const [draftInvoiceNumber, setDraftInvoiceNumber] = useState('');
  const [draftIssuedFrom, setDraftIssuedFrom] = useState('');
  const [draftIssuedTo, setDraftIssuedTo] = useState('');
  const [search, setSearch] = useState(initialSearch);
  const [paymentId, setPaymentId] = useState('');
  const [invoiceId, setInvoiceId] = useState('');
  const [issuedFrom, setIssuedFrom] = useState('');
  const [issuedTo, setIssuedTo] = useState('');
  const [status, setStatus] = useState<ReceiptStatus | undefined>();
  const [sortBy, setSortBy] = useState<ReceiptSortField>(RECEIPT_DEFAULT_SEARCH.sortBy);
  const [sortDirection, setSortDirection] = useState<ReceiptSortDirection>(
    RECEIPT_DEFAULT_SEARCH.sortDirection
  );
  const [page, setPage] = useState<number>(RECEIPT_DEFAULT_SEARCH.page);
  const [size] = useState(RECEIPT_DEFAULT_SEARCH.size);
  const [filterError, setFilterError] = useState<string | undefined>();
  const [resolvingFilters, setResolvingFilters] = useState(false);

  const query = useReceipts({
    invoiceId,
    issuedFrom: toDateTimeFilter(issuedFrom),
    issuedTo: toDateTimeFilter(issuedTo),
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
  const allocationNumberMap = useAllocationNumberMap(rows.map((row) => row.paymentId));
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
    setIssuedFrom(draftIssuedFrom);
    setIssuedTo(draftIssuedTo);
  };

  const resetFilters = () => {
    setDraftSearch('');
    setDraftPaymentNumber('');
    setDraftInvoiceNumber('');
    setDraftIssuedFrom('');
    setDraftIssuedTo('');
    setSearch('');
    setPaymentId('');
    setInvoiceId('');
    setFilterError(undefined);
    setIssuedFrom('');
    setIssuedTo('');
    setStatus(undefined);
    setSortBy(RECEIPT_DEFAULT_SEARCH.sortBy);
    setSortDirection(RECEIPT_DEFAULT_SEARCH.sortDirection);
    setPage(0);
  };

  return (
    <section className="space-y-6" aria-labelledby="receipts-title">
      <div>
        <p className="text-sm font-medium text-blue-700">Billing</p>
        <h2 id="receipts-title" className="mt-1 text-2xl font-bold text-gray-900">
          Receipts
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-gray-600">
          Search and review issued receipts using the frozen Sprint 5 backend contract.
        </p>
      </div>

      <form
        className="grid gap-3 rounded-lg border border-gray-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-6"
        onSubmit={(event) => void submitSearch(event)}
        aria-label="Receipt search"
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
          placeholder="Receipt or payment number"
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
            setStatus((event.target.value || undefined) as ReceiptStatus | undefined);
            setPage(0);
          }}
          options={statusOptions}
        />
        <Input
          label="Issued From"
          type="datetime-local"
          value={draftIssuedFrom}
          onChange={(event) => setDraftIssuedFrom(event.target.value)}
        />
        <Input
          label="Issued To"
          type="datetime-local"
          value={draftIssuedTo}
          onChange={(event) => setDraftIssuedTo(event.target.value)}
        />
        <Select
          label="Sort by"
          value={sortBy}
          onChange={(event) => {
            setSortBy(event.target.value as ReceiptSortField);
            setPage(0);
          }}
          options={sortOptions}
        />
        <div className="flex items-end gap-2 xl:col-span-5">
          <Select
            label="Direction"
            value={sortDirection}
            onChange={(event) => {
              setSortDirection(event.target.value as ReceiptSortDirection);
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
          aria-label="Receipts"
          data={rows}
          getRowKey={(row) => row.id}
          loading={query.isLoading}
          loadingContent={<Skeleton className="mx-auto h-8 w-48" />}
          emptyContent={
            <EmptyState
              title="No receipts found"
              description="No receipts matched the selected search and filters."
            />
          }
          errorContent={
            query.isError ? (
              <ErrorState
                title="Unable to load receipts"
                description={
                  query.error instanceof Error ? query.error.message : 'The request failed.'
                }
                onRetry={() => void query.refetch()}
              />
            ) : undefined
          }
          columns={[
            { id: 'receiptNumber', header: 'Receipt Number', cell: (row) => row.receiptNumber },
            {
              id: 'status',
              header: 'Status',
              cell: (row) => (
                <Badge variant={getReceiptStatusVariant(row.status)}>
                  {getReceiptStatusLabel(row.status)}
                </Badge>
              ),
            },
            {
              id: 'paymentNumber',
              header: 'Payment Number',
              cell: (row) => row.payment.paymentNumber,
            },
            {
              id: 'allocationNumber',
              header: 'Allocation Number',
              cell: (row) => allocationNumberMap[row.paymentId] ?? 'N/A',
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
              header: 'Amount',
              cell: (row) => formatReceiptCurrency(row.receiptAmount),
            },
            { id: 'issuedAt', header: 'Issued At', cell: (row) => formatReceiptDate(row.issuedAt) },
            {
              id: 'reissue',
              header: 'Copy',
              cell: (row) => (row.isReissue ? 'Reissued copy' : 'Original'),
            },
          ]}
          rowActions={(row: ReceiptResponseDto) =>
            canRead ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => navigate(BILLING_ROUTES.RECEIPT_DETAIL(row.id))}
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
    </section>
  );
}
