import type { FormEvent } from 'react';
import { useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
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
import { normalizeApiError } from '../../../services/apiError';
import { searchInvoices, searchPayments } from '../api';
import {
  BILLING_ROUTES,
  LEDGER_DEFAULT_SEARCH,
  LEDGER_EVENT_TYPES,
  LEDGER_SORT_DIRECTIONS,
  LEDGER_SORT_FIELDS,
} from '../constants';
import { useLedgers, usePfaNumberMap } from '../hooks';
import type {
  LedgerEventType,
  LedgerResponseDto,
  LedgerSortDirection,
  LedgerSortField,
} from '../types';
import {
  formatLedgerCurrency,
  formatLedgerDate,
  getLedgerEventLabel,
  getLedgerEventTone,
  getLedgerPrimaryReference,
} from '../utils';

const eventOptions = [
  { label: 'All event types', value: '' },
  ...Object.values(LEDGER_EVENT_TYPES).map((eventType) => ({
    label: getLedgerEventLabel(eventType),
    value: eventType,
  })),
];

const sortOptions = [
  { label: 'Event Timestamp', value: LEDGER_SORT_FIELDS.EVENT_TIMESTAMP },
  { label: 'Event Type', value: LEDGER_SORT_FIELDS.EVENT_TYPE },
  { label: 'Created Date', value: LEDGER_SORT_FIELDS.CREATED_AT },
  { label: 'Last Updated', value: LEDGER_SORT_FIELDS.UPDATED_AT },
];

const directionOptions = [
  { label: 'Descending', value: LEDGER_SORT_DIRECTIONS.DESC },
  { label: 'Ascending', value: LEDGER_SORT_DIRECTIONS.ASC },
];

function toDateTimeFilter(value: string): string | undefined {
  return value ? new Date(value).toISOString() : undefined;
}

export default function LedgersPage() {
  const navigate = useNavigate();
  const [draftPaymentNumber, setDraftPaymentNumber] = useState('');
  const [draftInvoiceNumber, setDraftInvoiceNumber] = useState('');
  const [draftCorrelationId, setDraftCorrelationId] = useState('');
  const [draftEventFrom, setDraftEventFrom] = useState('');
  const [draftEventTo, setDraftEventTo] = useState('');
  const [paymentId, setPaymentId] = useState('');
  const [invoiceId, setInvoiceId] = useState('');
  const [correlationId, setCorrelationId] = useState('');
  const [eventFrom, setEventFrom] = useState('');
  const [eventTo, setEventTo] = useState('');
  const [eventType, setEventType] = useState<LedgerEventType | undefined>();
  const [sortBy, setSortBy] = useState<LedgerSortField>(LEDGER_DEFAULT_SEARCH.sortBy);
  const [sortDirection, setSortDirection] = useState<LedgerSortDirection>(
    LEDGER_DEFAULT_SEARCH.sortDirection
  );
  const [page, setPage] = useState<number>(LEDGER_DEFAULT_SEARCH.page);
  const [size] = useState(LEDGER_DEFAULT_SEARCH.size);
  const [filterError, setFilterError] = useState<string | undefined>();
  const [resolvingFilters, setResolvingFilters] = useState(false);

  const query = useLedgers({
    correlationId,
    eventFrom: toDateTimeFilter(eventFrom),
    eventTo: toDateTimeFilter(eventTo),
    eventType,
    invoiceId,
    page,
    paymentId,
    size,
    sortBy,
    sortDirection,
  });

  const rows = query.data?.content ?? [];
  const pfaNumberMap = usePfaNumberMap(rows.map((row) => row.pfaId));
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
    setPaymentId(resolvedPaymentId);
    setInvoiceId(resolvedInvoiceId);
    setCorrelationId(draftCorrelationId.trim());
    setEventFrom(draftEventFrom);
    setEventTo(draftEventTo);
  };

  const resetFilters = () => {
    setDraftPaymentNumber('');
    setDraftInvoiceNumber('');
    setDraftCorrelationId('');
    setDraftEventFrom('');
    setDraftEventTo('');
    setPaymentId('');
    setInvoiceId('');
    setCorrelationId('');
    setEventFrom('');
    setEventTo('');
    setEventType(undefined);
    setFilterError(undefined);
    setSortBy(LEDGER_DEFAULT_SEARCH.sortBy);
    setSortDirection(LEDGER_DEFAULT_SEARCH.sortDirection);
    setPage(0);
  };

  return (
    <section className="space-y-6" aria-labelledby="ledger-title">
      <div>
        <p className="text-sm font-medium text-blue-700">Billing</p>
        <h2 id="ledger-title" className="mt-1 text-2xl font-bold text-gray-900">
          Financial Ledger
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-gray-600">
          Review immutable financial events using approved read-only ledger filters.
        </p>
      </div>

      <form
        className="grid gap-3 rounded-lg border border-gray-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-6"
        onSubmit={(event) => void submitSearch(event)}
        aria-label="Ledger search"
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
          label="Event Type"
          value={eventType ?? ''}
          onChange={(event) => {
            setEventType((event.target.value || undefined) as LedgerEventType | undefined);
            setPage(0);
          }}
          options={eventOptions}
        />
        <Input
          label="Correlation ID"
          value={draftCorrelationId}
          onChange={(event) => setDraftCorrelationId(event.target.value)}
          placeholder="Approved audit reference"
          maxLength={100}
        />
        <Input
          label="Event From"
          type="datetime-local"
          value={draftEventFrom}
          onChange={(event) => setDraftEventFrom(event.target.value)}
        />
        <Input
          label="Event To"
          type="datetime-local"
          value={draftEventTo}
          onChange={(event) => setDraftEventTo(event.target.value)}
        />
        <Select
          label="Sort by"
          value={sortBy}
          onChange={(event) => {
            setSortBy(event.target.value as LedgerSortField);
            setPage(0);
          }}
          options={sortOptions}
        />
        <div className="flex items-end gap-2 xl:col-span-5">
          <Select
            label="Direction"
            value={sortDirection}
            onChange={(event) => {
              setSortDirection(event.target.value as LedgerSortDirection);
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
          aria-label="Financial ledger"
          data={rows}
          getRowKey={(row) => row.id}
          loading={query.isLoading}
          loadingContent={<Skeleton className="mx-auto h-8 w-48" />}
          emptyContent={
            <EmptyState
              title="No ledger events found"
              description="No immutable financial events matched the selected filters."
            />
          }
          errorContent={
            query.isError ? (
              <ErrorState
                title="Unable to load ledger"
                description={
                  query.error instanceof Error ? query.error.message : 'The request failed.'
                }
                onRetry={() => void query.refetch()}
              />
            ) : undefined
          }
          columns={[
            {
              id: 'eventType',
              header: 'Event Type',
              cell: (row) => (
                <Badge variant={getLedgerEventTone(row.eventType)}>
                  {getLedgerEventLabel(row.eventType)}
                </Badge>
              ),
            },
            {
              id: 'eventTimestamp',
              header: 'Event Timestamp',
              cell: (row) => formatLedgerDate(row.eventTimestamp),
            },
            {
              id: 'amount',
              header: 'Amount',
              cell: (row) => formatLedgerCurrency(row.amount, row.currencyCode),
            },
            {
              id: 'pfaNumber',
              header: 'PFA Number',
              cell: (row) =>
                row.pfa?.pfaNumber ?? pfaNumberMap[row.pfaId] ?? 'Loading PFA number...',
            },
            {
              id: 'invoiceNumber',
              header: 'Invoice Number',
              cell: (row) => row.invoice?.invoiceNumber ?? 'N/A',
            },
            {
              id: 'paymentNumber',
              header: 'Payment Number',
              cell: (row) => row.payment?.paymentNumber ?? 'N/A',
            },
            { id: 'source', header: 'Source', cell: (row) => row.sourceAggregate },
            {
              id: 'reference',
              header: 'Business Reference',
              cell: (row) => getLedgerPrimaryReference(row),
            },
            {
              id: 'correlation',
              header: 'Correlation ID',
              cell: (row) => row.correlationId ?? 'N/A',
            },
          ]}
          rowActions={(row: LedgerResponseDto) => (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => navigate(BILLING_ROUTES.LEDGER_DETAIL(row.id))}
              leftIcon={<Eye className="h-4 w-4" aria-hidden="true" />}
            >
              View
            </Button>
          )}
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
