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
import {
  BILLING_ROUTES,
  PFA_DEFAULT_SEARCH,
  PFA_SORT_DIRECTIONS,
  PFA_SORT_FIELDS,
  PFA_STATUS,
} from '../constants';
import { usePatientFinancialAccounts } from '../hooks';
import type {
  PatientFinancialAccountDto,
  PfaSortDirection,
  PfaSortField,
  PfaStatus,
} from '../types';
import { formatPfaCurrency, formatPfaDate, getPfaPatientName, getPfaStatusLabel } from '../utils';

const statusOptions = [
  { label: 'All statuses', value: '' },
  { label: 'Active', value: PFA_STATUS.ACTIVE },
  { label: 'On Hold', value: PFA_STATUS.ON_HOLD },
  { label: 'Closed', value: PFA_STATUS.CLOSED },
] as const;

const sortOptions = [
  { label: 'Last Updated', value: PFA_SORT_FIELDS.UPDATED_AT },
  { label: 'Created Date', value: PFA_SORT_FIELDS.CREATED_AT },
  { label: 'PFA Number', value: PFA_SORT_FIELDS.PFA_NUMBER },
  { label: 'Current Balance', value: PFA_SORT_FIELDS.CURRENT_BALANCE },
  { label: 'Outstanding Amount', value: PFA_SORT_FIELDS.OUTSTANDING_AMOUNT },
] as const;

const directionOptions = [
  { label: 'Descending', value: PFA_SORT_DIRECTIONS.DESC },
  { label: 'Ascending', value: PFA_SORT_DIRECTIONS.ASC },
] as const;

function statusVariant(status: PfaStatus) {
  if (status === PFA_STATUS.ACTIVE) return 'success';
  if (status === PFA_STATUS.ON_HOLD) return 'warning';
  return 'outline';
}

export default function PatientAccountsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') ?? '';
  const [draftSearch, setDraftSearch] = useState(initialSearch);
  const [search, setSearch] = useState(initialSearch);
  const [status, setStatus] = useState<PfaStatus | undefined>();
  const [sortBy, setSortBy] = useState<PfaSortField>(PFA_DEFAULT_SEARCH.sortBy);
  const [sortDirection, setSortDirection] = useState<PfaSortDirection>(
    PFA_DEFAULT_SEARCH.sortDirection
  );
  const [page, setPage] = useState<number>(PFA_DEFAULT_SEARCH.page);
  const [size] = useState(PFA_DEFAULT_SEARCH.size);

  const query = usePatientFinancialAccounts({
    page,
    search,
    size,
    sortBy,
    sortDirection,
    status,
  });

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(0);
    setSearch(draftSearch);
  };

  const resetFilters = () => {
    setDraftSearch('');
    setSearch('');
    setStatus(undefined);
    setSortBy(PFA_DEFAULT_SEARCH.sortBy);
    setSortDirection(PFA_DEFAULT_SEARCH.sortDirection);
    setPage(0);
  };

  const rows = query.data?.content ?? [];
  const totalPages = query.data?.totalPages ?? 0;
  const currentPage = (query.data?.page ?? page) + 1;

  return (
    <section className="space-y-6" aria-labelledby="patient-accounts-title">
      <div>
        <p className="text-sm font-medium text-blue-700">Billing</p>
        <h2 id="patient-accounts-title" className="mt-1 text-2xl font-bold text-gray-900">
          Patient Accounts
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-gray-600">
          Review patient financial accounts using the verified backend PFA contract.
        </p>
      </div>

      <form
        className="grid gap-3 rounded-lg border border-gray-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5"
        onSubmit={submitSearch}
        aria-label="Patient financial account search"
      >
        <Input
          label="Search"
          value={draftSearch}
          onChange={(event) => setDraftSearch(event.target.value)}
          placeholder="PFA number or patient"
        />
        <Select
          label="Status"
          value={status ?? ''}
          onChange={(event) => {
            setStatus((event.target.value || undefined) as PfaStatus | undefined);
            setPage(0);
          }}
          options={statusOptions}
        />
        <Select
          label="Sort by"
          value={sortBy}
          onChange={(event) => {
            setSortBy(event.target.value as PfaSortField);
            setPage(0);
          }}
          options={sortOptions}
        />
        <Select
          label="Direction"
          value={sortDirection}
          onChange={(event) => {
            setSortDirection(event.target.value as PfaSortDirection);
            setPage(0);
          }}
          options={directionOptions}
        />
        <div className="flex items-end gap-2">
          <Button type="submit" leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}>
            Search
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={resetFilters}
            leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
          >
            Reset
          </Button>
        </div>
      </form>

      <div className="rounded-lg border border-gray-200 bg-white">
        <DataTable
          aria-label="Patient financial accounts"
          data={rows}
          getRowKey={(row) => row.id}
          loading={query.isLoading}
          loadingContent={<Skeleton className="mx-auto h-8 w-48" />}
          emptyContent={
            <EmptyState
              title="No patient accounts found"
              description="No patient financial accounts matched the selected search and filters."
            />
          }
          errorContent={
            query.isError ? (
              <ErrorState
                title="Unable to load patient accounts"
                description={
                  query.error instanceof Error ? query.error.message : 'The request failed.'
                }
                onRetry={() => void query.refetch()}
              />
            ) : undefined
          }
          columns={[
            { id: 'pfaNumber', header: 'PFA Number', cell: (row) => row.pfaNumber },
            { id: 'patient', header: 'Patient', cell: (row) => getPfaPatientName(row) },
            {
              id: 'status',
              header: 'Status',
              cell: (row) => (
                <Badge variant={statusVariant(row.status)}>{getPfaStatusLabel(row.status)}</Badge>
              ),
            },
            {
              id: 'currentBalance',
              header: 'Current Balance',
              cell: (row) => formatPfaCurrency(row.currentBalance),
            },
            {
              id: 'outstandingAmount',
              header: 'Outstanding',
              cell: (row) => formatPfaCurrency(row.outstandingAmount),
            },
            {
              id: 'advanceBalance',
              header: 'Advance',
              cell: (row) => formatPfaCurrency(row.advanceBalance),
            },
            {
              id: 'updatedAt',
              header: 'Last Updated',
              cell: (row) => formatPfaDate(row.updatedAt),
            },
          ]}
          rowActions={(row: PatientFinancialAccountDto) => (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => navigate(BILLING_ROUTES.PATIENT_ACCOUNT_DETAIL(row.id))}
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
