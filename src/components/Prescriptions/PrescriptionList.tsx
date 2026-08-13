import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Filter, Plus, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { searchPrescriptions } from '../../services/api';
import { queryKeys } from '../../services/queryKeys';
import {
  PRESCRIPTION_DEFAULT_PAGE,
  PRESCRIPTION_DEFAULT_PAGE_SIZE,
  PRESCRIPTION_PERMISSIONS,
  PRESCRIPTION_ROUTES,
  PRESCRIPTION_STATUS,
} from '../../constants/prescriptions';
import type { PrescriptionSearchParams, PrescriptionStatus } from '../../types/api';
import type { DoctorDto, PatientDto } from '../../types/api';
import { buildPrescriptionSearchParams } from '../../utils/prescriptionUtils';
import { hasPermission } from '../../utils/permissions';
import { useAuth } from '../../context/useAuth';
import DoctorSelector from '../Common/DoctorSelector';
import EmptyState from './EmptyState';
import ErrorState from './ErrorState';
import LoadingSkeleton from './LoadingSkeleton';
import Pagination from './Pagination';
import PatientSelector from '../Common/PatientSelector';
import PrescriptionTable from './PrescriptionTable';

const STATUS_FILTER_OPTIONS: Array<{ label: string; value: PrescriptionStatus | 'ALL' }> = [
  { label: 'All Statuses', value: 'ALL' },
  { label: 'Draft', value: PRESCRIPTION_STATUS.DRAFT },
  { label: 'Active', value: PRESCRIPTION_STATUS.ACTIVE },
  { label: 'Cancelled', value: PRESCRIPTION_STATUS.CANCELLED },
];

export default function PrescriptionList() {
  const { user } = useAuth();
  const canRead = hasPermission(user, PRESCRIPTION_PERMISSIONS.READ);
  const canCreate = hasPermission(user, PRESCRIPTION_PERMISSIONS.CREATE);
  const hospitalId = user?.hospitals?.[0]?.hospitalId ?? sessionStorage.getItem('hospitalId') ?? '';
  const [selectedPatient, setSelectedPatient] = useState<PatientDto | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorDto | null>(null);
  const [status, setStatus] = useState<PrescriptionStatus | 'ALL'>('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(PRESCRIPTION_DEFAULT_PAGE);
  const [size, setSize] = useState(PRESCRIPTION_DEFAULT_PAGE_SIZE);

  const searchParams = useMemo<PrescriptionSearchParams>(
    () =>
      buildPrescriptionSearchParams({
        patientId: selectedPatient?.id,
        doctorId: selectedDoctor?.id,
        status: status === 'ALL' ? undefined : status,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        page,
        size,
      }),
    [dateFrom, dateTo, page, selectedDoctor?.id, selectedPatient?.id, size, status]
  );

  const {
    data: prescriptionPage,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.prescriptions.search(searchParams),
    queryFn: () => searchPrescriptions(searchParams),
    enabled: canRead,
  });

  const prescriptions = prescriptionPage?.content ?? [];
  const totalPages = prescriptionPage?.totalPages ?? 0;
  const totalElements = prescriptionPage?.totalElements ?? 0;
  const hasFilters =
    selectedPatient !== null ||
    selectedDoctor !== null ||
    status !== 'ALL' ||
    dateFrom !== '' ||
    dateTo !== '';

  const resetFilters = () => {
    setSelectedPatient(null);
    setSelectedDoctor(null);
    setStatus('ALL');
    setDateFrom('');
    setDateTo('');
    setPage(PRESCRIPTION_DEFAULT_PAGE);
    setSize(PRESCRIPTION_DEFAULT_PAGE_SIZE);
  };

  const handleFilterChange = (update: () => void) => {
    update();
    setPage(PRESCRIPTION_DEFAULT_PAGE);
  };

  if (!canRead) {
    return (
      <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6">
        <ErrorState
          title="Prescriptions unavailable"
          message="You do not have permission to view prescriptions."
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-gray-900">Prescriptions</h1>
          <p className="text-gray-600">Review prescriptions using approved clinical filters</p>
        </div>
        {canCreate && (
          <Link
            to={PRESCRIPTION_ROUTES.NEW}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            New Prescription
          </Link>
        )}
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          <div className="min-w-0">
            <PatientSelector
              value={selectedPatient}
              onSelect={(patient) => handleFilterChange(() => setSelectedPatient(patient))}
              hospitalId={hospitalId}
              disabled={!hospitalId}
              placeholder="Search patient ID or name"
            />
          </div>
          <div className="min-w-0">
            <DoctorSelector
              value={selectedDoctor}
              onSelect={(doctor) => handleFilterChange(() => setSelectedDoctor(doctor))}
              hospitalId={hospitalId}
              disabled={!hospitalId}
              placeholder="Search doctor ID or name"
            />
          </div>
          <label className="min-w-0">
            <span className="mb-1 block text-sm font-medium text-gray-700">Status</span>
            <select
              value={status}
              onChange={(event) =>
                handleFilterChange(() =>
                  setStatus(event.target.value as PrescriptionStatus | 'ALL')
                )
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
            >
              {STATUS_FILTER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="min-w-0">
            <span className="mb-1 block text-sm font-medium text-gray-700">Date From</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(event) => handleFilterChange(() => setDateFrom(event.target.value))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <label className="min-w-0">
            <span className="mb-1 block text-sm font-medium text-gray-700">Date To</span>
            <input
              type="date"
              value={dateTo}
              onChange={(event) => handleFilterChange(() => setDateTo(event.target.value))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
            />
          </label>
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Filter className="h-4 w-4" />
            <span>Backend-approved filters only</span>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            disabled={!hasFilters}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Filters
          </button>
        </div>
      </div>

      <div className="w-full max-w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        {isLoading ? (
          <LoadingSkeleton rows={6} columns={6} label="Loading prescriptions" />
        ) : isError ? (
          <ErrorState
            title="Failed to load prescriptions"
            message={error instanceof Error ? error.message : 'Please try again.'}
            onRetry={() => {
              void refetch();
            }}
          />
        ) : prescriptions.length === 0 ? (
          <EmptyState
            title="No prescriptions found"
            description={
              hasFilters
                ? 'No prescriptions match the selected filters.'
                : 'No prescriptions have been created yet.'
            }
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                  Reset Filters
                </button>
              ) : undefined
            }
          />
        ) : (
          <PrescriptionTable prescriptions={prescriptions} canRead={canRead} />
        )}
      </div>

      <Pagination
        page={page}
        size={size}
        totalElements={totalElements}
        totalPages={totalPages}
        onPageChange={setPage}
        onPageSizeChange={(nextSize) => {
          setSize(nextSize);
          setPage(PRESCRIPTION_DEFAULT_PAGE);
        }}
      />
    </div>
  );
}
