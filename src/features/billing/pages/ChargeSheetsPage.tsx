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
import type { PatientDto } from '../../../types/api';
import { getCurrentHospitalId } from '../../../utils/hospitalManager';
import { PatientSearchDialog } from '../components';
import {
  BILLING_ROUTES,
  CHARGE_SHEET_DEFAULT_SEARCH,
  CHARGE_SHEET_SORT_DIRECTIONS,
  CHARGE_SHEET_SORT_FIELDS,
  CHARGE_SHEET_SOURCE_MODULE,
  CHARGE_SHEET_STATUS,
} from '../constants';
import { useChargeSheets } from '../hooks';
import { usePermission } from '../../../hooks/usePermission';
import type {
  ChargeSheetResponseDto,
  ChargeSheetSortDirection,
  ChargeSheetSortField,
  ChargeSheetSourceModule,
  ChargeSheetStatus,
} from '../types';
import {
  formatChargeSheetCurrency,
  formatChargeSheetDate,
  formatChargeSheetSourceModule,
  getChargeSheetPatientName,
  getChargeSheetStatusLabel,
  getChargeSheetStatusVariant,
} from '../utils';

const statusOptions = [
  { label: 'All statuses', value: '' },
  { label: 'Draft', value: CHARGE_SHEET_STATUS.DRAFT },
  { label: 'Submitted', value: CHARGE_SHEET_STATUS.SUBMITTED },
  { label: 'Verified', value: CHARGE_SHEET_STATUS.VERIFIED },
  { label: 'Posted', value: CHARGE_SHEET_STATUS.POSTED },
  { label: 'Cancelled', value: CHARGE_SHEET_STATUS.CANCELLED },
  { label: 'Archived', value: CHARGE_SHEET_STATUS.ARCHIVED },
] as const;

const sourceModuleOptions = [
  { label: 'All sources', value: '' },
  { label: 'Appointment', value: CHARGE_SHEET_SOURCE_MODULE.APPOINTMENT },
  { label: 'Laboratory', value: CHARGE_SHEET_SOURCE_MODULE.LABORATORY },
  { label: 'Pharmacy', value: CHARGE_SHEET_SOURCE_MODULE.PHARMACY },
  { label: 'IPD', value: CHARGE_SHEET_SOURCE_MODULE.IPD },
  { label: 'Procedure', value: CHARGE_SHEET_SOURCE_MODULE.PROCEDURE },
  { label: 'Radiology', value: CHARGE_SHEET_SOURCE_MODULE.RADIOLOGY },
  { label: 'Emergency', value: CHARGE_SHEET_SOURCE_MODULE.EMERGENCY },
  { label: 'Manual', value: CHARGE_SHEET_SOURCE_MODULE.MANUAL },
  { label: 'Other', value: CHARGE_SHEET_SOURCE_MODULE.OTHER },
] as const;

const sortOptions = [
  { label: 'Created Date', value: CHARGE_SHEET_SORT_FIELDS.CREATED_AT },
  { label: 'Last Updated', value: CHARGE_SHEET_SORT_FIELDS.UPDATED_AT },
  { label: 'Charge Sheet Number', value: CHARGE_SHEET_SORT_FIELDS.CHARGE_SHEET_NUMBER },
] as const;

const directionOptions = [
  { label: 'Descending', value: CHARGE_SHEET_SORT_DIRECTIONS.DESC },
  { label: 'Ascending', value: CHARGE_SHEET_SORT_DIRECTIONS.ASC },
] as const;

export default function ChargeSheetsPage() {
  const navigate = useNavigate();
  const canCreate = usePermission('billing.charge-sheet.create');
  const [draftSearch, setDraftSearch] = useState('');
  const [draftPatient, setDraftPatient] = useState<PatientDto | null>(null);
  const [patientSearchOpen, setPatientSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [patientId, setPatientId] = useState('');
  const [status, setStatus] = useState<ChargeSheetStatus | undefined>();
  const [sourceModule, setSourceModule] = useState<ChargeSheetSourceModule | undefined>();
  const [sortBy, setSortBy] = useState<ChargeSheetSortField>(CHARGE_SHEET_DEFAULT_SEARCH.sortBy);
  const [sortDirection, setSortDirection] = useState<ChargeSheetSortDirection>(
    CHARGE_SHEET_DEFAULT_SEARCH.sortDirection
  );
  const [page, setPage] = useState<number>(CHARGE_SHEET_DEFAULT_SEARCH.page);
  const [size] = useState(CHARGE_SHEET_DEFAULT_SEARCH.size);
  const hospitalId = getCurrentHospitalId() ?? '';

  const query = useChargeSheets({
    page,
    patientId,
    search,
    size,
    sortBy,
    sortDirection,
    sourceModule,
    status,
  });

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(0);
    setSearch(draftSearch);
    setPatientId(draftPatient?.id ?? '');
  };

  const resetFilters = () => {
    setDraftSearch('');
    setDraftPatient(null);
    setSearch('');
    setPatientId('');
    setStatus(undefined);
    setSourceModule(undefined);
    setSortBy(CHARGE_SHEET_DEFAULT_SEARCH.sortBy);
    setSortDirection(CHARGE_SHEET_DEFAULT_SEARCH.sortDirection);
    setPage(0);
  };

  const rows = query.data?.content ?? [];
  const totalPages = query.data?.totalPages ?? 0;
  const currentPage = (query.data?.page ?? page) + 1;

  return (
    <section className="space-y-6" aria-labelledby="charge-sheets-title">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-blue-700">Billing</p>
            <h2 id="charge-sheets-title" className="mt-1 text-2xl font-bold text-gray-900">
              Charge Sheets
            </h2>
            <p className="mt-2 max-w-3xl text-sm text-gray-600">
              Review and manage hospital-scoped charge sheets using the verified backend contract.
            </p>
          </div>
          {canCreate && (
            <Button
              type="button"
              onClick={() => navigate(BILLING_ROUTES.CHARGE_SHEET_CREATE)}
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              Create Charge Sheet
            </Button>
          )}
        </div>
      </div>

      <form
        className="grid gap-3 rounded-lg border border-gray-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-6"
        onSubmit={submitSearch}
        aria-label="Charge sheet search"
      >
        <Input
          label="Search"
          value={draftSearch}
          onChange={(event) => setDraftSearch(event.target.value)}
          placeholder="Charge sheet number or patient"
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
        <Select
          label="Status"
          value={status ?? ''}
          onChange={(event) => {
            setStatus((event.target.value || undefined) as ChargeSheetStatus | undefined);
            setPage(0);
          }}
          options={statusOptions}
        />
        <Select
          label="Source"
          value={sourceModule ?? ''}
          onChange={(event) => {
            setSourceModule(
              (event.target.value || undefined) as ChargeSheetSourceModule | undefined
            );
            setPage(0);
          }}
          options={sourceModuleOptions}
        />
        <Select
          label="Sort by"
          value={sortBy}
          onChange={(event) => {
            setSortBy(event.target.value as ChargeSheetSortField);
            setPage(0);
          }}
          options={sortOptions}
        />
        <div className="flex items-end gap-2">
          <Select
            label="Direction"
            value={sortDirection}
            onChange={(event) => {
              setSortDirection(event.target.value as ChargeSheetSortDirection);
              setPage(0);
            }}
            options={directionOptions}
          />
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
          aria-label="Charge sheets"
          data={rows}
          getRowKey={(row) => row.id}
          loading={query.isLoading}
          loadingContent={<Skeleton className="mx-auto h-8 w-48" />}
          emptyContent={
            <EmptyState
              title="No charge sheets found"
              description="No charge sheets matched the selected search and filters."
            />
          }
          errorContent={
            query.isError ? (
              <ErrorState
                title="Unable to load charge sheets"
                description={
                  query.error instanceof Error ? query.error.message : 'The request failed.'
                }
                onRetry={() => void query.refetch()}
              />
            ) : undefined
          }
          columns={[
            {
              id: 'chargeSheetNumber',
              header: 'Charge Sheet Number',
              cell: (row) => row.chargeSheetNumber,
            },
            { id: 'patient', header: 'Patient', cell: (row) => getChargeSheetPatientName(row) },
            {
              id: 'status',
              header: 'Status',
              cell: (row) => (
                <Badge variant={getChargeSheetStatusVariant(row.status)}>
                  {getChargeSheetStatusLabel(row.status)}
                </Badge>
              ),
            },
            {
              id: 'sourceModule',
              header: 'Source',
              cell: (row) => formatChargeSheetSourceModule(row.sourceModule),
            },
            {
              id: 'totalAmount',
              header: 'Total Amount',
              cell: (row) => formatChargeSheetCurrency(row.totalAmount),
            },
            {
              id: 'createdAt',
              header: 'Created Date',
              cell: (row) => formatChargeSheetDate(row.createdAt),
            },
            {
              id: 'updatedAt',
              header: 'Updated Date',
              cell: (row) => formatChargeSheetDate(row.updatedAt),
            },
          ]}
          rowActions={(row: ChargeSheetResponseDto) => (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => navigate(BILLING_ROUTES.CHARGE_SHEET_DETAIL(row.id))}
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
