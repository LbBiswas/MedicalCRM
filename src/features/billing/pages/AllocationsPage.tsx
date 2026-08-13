import type { FormEvent } from 'react';
import { useState } from 'react';
import { Eye, Plus, Search, X } from 'lucide-react';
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
import { usePermission } from '../../../hooks/usePermission';
import { normalizeApiError } from '../../../services/apiError';
import { searchInvoices, searchPayments } from '../api';
import { AllocationCreateDialog } from '../components';
import {
  ALLOCATION_DEFAULT_SEARCH,
  ALLOCATION_SORT_DIRECTIONS,
  ALLOCATION_SORT_FIELDS,
  ALLOCATION_STATUS,
  BILLING_ROUTES,
} from '../constants';
import { useAllocations, usePfaNumberMap } from '../hooks';
import type {
  AllocationResponseDto,
  AllocationSortDirection,
  AllocationSortField,
  AllocationStatus,
} from '../types';
import {
  formatPaymentCurrency,
  formatPaymentDate,
  getAllocationStatusLabel,
  getAllocationStatusVariant,
} from '../utils';

const statusOptions = [
  { label: 'All statuses', value: '' },
  ...Object.values(ALLOCATION_STATUS).map((status) => ({
    label: getAllocationStatusLabel(status),
    value: status,
  })),
];

const sortOptions = [
  { label: 'Created Date', value: ALLOCATION_SORT_FIELDS.CREATED_AT },
  { label: 'Last Updated', value: ALLOCATION_SORT_FIELDS.UPDATED_AT },
  { label: 'Allocation Date', value: ALLOCATION_SORT_FIELDS.ALLOCATION_DATE },
  { label: 'Allocation Number', value: ALLOCATION_SORT_FIELDS.ALLOCATION_NUMBER },
];

const directionOptions = [
  { label: 'Descending', value: ALLOCATION_SORT_DIRECTIONS.DESC },
  { label: 'Ascending', value: ALLOCATION_SORT_DIRECTIONS.ASC },
];

function toDateTimeFilter(value: string): string | undefined {
  return value ? new Date(value).toISOString() : undefined;
}

export default function AllocationsPage() {
  const navigate = useNavigate();
  const canRead = usePermission('billing.payment.read');
  const canCreate = usePermission('billing.payment.allocate');
  const [createOpen, setCreateOpen] = useState(false);
  const [draftPaymentNumber, setDraftPaymentNumber] = useState('');
  const [draftInvoiceNumber, setDraftInvoiceNumber] = useState('');
  const [draftDateFrom, setDraftDateFrom] = useState('');
  const [draftDateTo, setDraftDateTo] = useState('');
  const [paymentId, setPaymentId] = useState('');
  const [invoiceId, setInvoiceId] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [status, setStatus] = useState<AllocationStatus | undefined>();
  const [sortBy, setSortBy] = useState<AllocationSortField>(ALLOCATION_DEFAULT_SEARCH.sortBy);
  const [sortDirection, setSortDirection] = useState<AllocationSortDirection>(
    ALLOCATION_DEFAULT_SEARCH.sortDirection
  );
  const [page, setPage] = useState<number>(ALLOCATION_DEFAULT_SEARCH.page);
  const [size] = useState(ALLOCATION_DEFAULT_SEARCH.size);
  const [filterError, setFilterError] = useState<string | undefined>();
  const [resolvingFilters, setResolvingFilters] = useState(false);

  const query = useAllocations({
    dateFrom: toDateTimeFilter(dateFrom),
    dateTo: toDateTimeFilter(dateTo),
    invoiceId,
    page,
    paymentId,
    size,
    sortBy,
    sortDirection,
    status,
  });

  const rows = query.data?.content ?? [];
  const pfaNumberMap = usePfaNumberMap(rows.map((row) => row.payment.pfaId));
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
    setDateFrom(draftDateFrom);
    setDateTo(draftDateTo);
  };

  const resetFilters = () => {
    setDraftPaymentNumber('');
    setDraftInvoiceNumber('');
    setDraftDateFrom('');
    setDraftDateTo('');
    setPaymentId('');
    setInvoiceId('');
    setFilterError(undefined);
    setDateFrom('');
    setDateTo('');
    setStatus(undefined);
    setSortBy(ALLOCATION_DEFAULT_SEARCH.sortBy);
    setSortDirection(ALLOCATION_DEFAULT_SEARCH.sortDirection);
    setPage(0);
  };

  return (
    <section className="space-y-6" aria-labelledby="allocations-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing</p>
          <h2 id="allocations-title" className="mt-1 text-2xl font-bold text-gray-900">
            Payment Allocations
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-gray-600">
            Search, review and apply completed payments to invoices using approved business
            identifiers.
          </p>
        </div>
        {canCreate && (
          <Button
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setCreateOpen(true)}
          >
            Allocate Payment
          </Button>
        )}
      </div>

      <form
        className="grid gap-3 rounded-lg border border-gray-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-6"
        onSubmit={(event) => void submitSearch(event)}
        aria-label="Allocation search"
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
          label="Status"
          value={status ?? ''}
          onChange={(event) => {
            setStatus((event.target.value || undefined) as AllocationStatus | undefined);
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
            setSortBy(event.target.value as AllocationSortField);
            setPage(0);
          }}
          options={sortOptions}
        />
        <div className="flex items-end gap-2 xl:col-span-6">
          <Select
            label="Direction"
            value={sortDirection}
            onChange={(event) => {
              setSortDirection(event.target.value as AllocationSortDirection);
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
          aria-label="Payment allocations"
          data={rows}
          getRowKey={(row) => row.id}
          loading={query.isLoading}
          loadingContent={<Skeleton className="mx-auto h-8 w-48" />}
          emptyContent={
            <EmptyState
              title="No allocations found"
              description="No allocations matched the selected filters."
            />
          }
          errorContent={
            query.isError ? (
              <ErrorState
                title="Unable to load allocations"
                description={
                  query.error instanceof Error ? query.error.message : 'The request failed.'
                }
                onRetry={() => void query.refetch()}
              />
            ) : undefined
          }
          columns={[
            {
              id: 'allocationNumber',
              header: 'Allocation Number',
              cell: (row) => row.allocationNumber,
            },
            {
              id: 'status',
              header: 'Status',
              cell: (row) => (
                <Badge variant={getAllocationStatusVariant(row.status)}>
                  {getAllocationStatusLabel(row.status)}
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
              cell: (row) => row.invoice.invoiceNumber,
            },
            {
              id: 'pfaNumber',
              header: 'PFA Number',
              cell: (row) => pfaNumberMap[row.payment.pfaId] ?? 'Loading PFA number...',
            },
            {
              id: 'amount',
              header: 'Allocated Amount',
              cell: (row) => formatPaymentCurrency(row.amount),
            },
            {
              id: 'allocationDate',
              header: 'Allocation Date',
              cell: (row) => formatPaymentDate(row.allocationDate),
            },
          ]}
          rowActions={(row: AllocationResponseDto) =>
            canRead ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => navigate(BILLING_ROUTES.ALLOCATION_DETAIL(row.id))}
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
      <AllocationCreateDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(paymentId) => navigate(BILLING_ROUTES.PAYMENT_DETAIL(paymentId))}
      />
    </section>
  );
}
