import { Search, UserCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  DataTable,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Pagination,
} from '../../../components/shared';
import { useDebouncedValue } from '../../../components/Common/useDebouncedValue';
import type { DataTableColumn } from '../../../components/shared/DataTable';
import type { PatientDto } from '../../../types/api';
import { useBillingPatientSearch } from '../hooks';

interface PatientSearchDialogProps {
  readonly hospitalId: string;
  readonly onClose: () => void;
  readonly onSelect: (patient: PatientDto) => void;
  readonly open: boolean;
}

const PAGE_SIZE = 10;
const MIN_SEARCH_LENGTH = 2;

function formatPatientName(patient: PatientDto): string {
  return `${patient.firstName} ${patient.lastName}`.trim() || patient.patientId;
}

function formatGender(patient: PatientDto): string {
  if (typeof patient.genderCode === 'string') return patient.genderCode || patient.gender || 'N/A';
  return patient.genderCode.commonDesc || patient.gender || 'N/A';
}

function formatAge(dateOfBirth: string): string {
  const birthDate = new Date(dateOfBirth);
  if (Number.isNaN(birthDate.getTime())) return 'N/A';

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDelta = today.getMonth() - birthDate.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < birthDate.getDate())) {
    age -= 1;
  }

  return age >= 0 ? String(age) : 'N/A';
}

export function PatientSearchDialog({
  hospitalId,
  onClose,
  onSelect,
  open,
}: PatientSearchDialogProps) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebouncedValue(search, 300);
  const query = useBillingPatientSearch({
    hospitalId,
    page,
    search: debouncedSearch,
    size: PAGE_SIZE,
    sort: ['firstName,asc'],
  });
  const trimmedSearch = debouncedSearch.trim();
  const canSearch = trimmedSearch.length >= MIN_SEARCH_LENGTH;

  useEffect(() => {
    setPage(0);
  }, [trimmedSearch]);

  const columns = useMemo<readonly DataTableColumn<PatientDto>[]>(
    () => [
      { id: 'name', header: 'Patient', cell: (patient) => formatPatientName(patient) },
      { id: 'patientId', header: 'Patient Number / UHID', cell: (patient) => patient.patientId },
      { id: 'gender', header: 'Gender', cell: (patient) => formatGender(patient) },
      { id: 'age', header: 'Age', cell: (patient) => formatAge(patient.dateOfBirth) },
      { id: 'mobile', header: 'Mobile', cell: (patient) => patient.phone || 'N/A' },
    ],
    []
  );

  const content = query.data?.content ?? [];
  const totalPages = query.data?.totalPages ?? 0;

  return (
    <Modal
      className="max-w-5xl"
      description="Search by patient number, UHID, patient name, or mobile number."
      onClose={onClose}
      open={open}
      title="Select Patient"
    >
      <div className="space-y-4">
        <Input
          id="billing-patient-search"
          label="Patient Search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Enter at least 2 characters"
          prefix={<Search className="h-4 w-4" aria-hidden="true" />}
        />

        {!hospitalId && (
          <ErrorState
            title="Hospital context required"
            description="Select a hospital before searching for patients."
            className="rounded-md border border-red-200 bg-red-50"
          />
        )}

        {hospitalId && !canSearch && (
          <EmptyState
            title="Start patient search"
            description="Enter at least 2 characters to search by patient number, UHID, name, or mobile."
          />
        )}

        {hospitalId && canSearch && (
          <div className="rounded-md border border-gray-200">
            <DataTable
              aria-label="Patient search results"
              columns={columns}
              data={content}
              emptyContent={
                <EmptyState
                  title="No patients found"
                  description="Try another patient number, name, or mobile number."
                />
              }
              errorContent={
                query.isError ? (
                  <ErrorState
                    title="Unable to search patients"
                    description={
                      query.error instanceof Error ? query.error.message : 'Patient search failed.'
                    }
                    onRetry={() => void query.refetch()}
                  />
                ) : undefined
              }
              getRowKey={(patient) => patient.id}
              loading={query.isLoading || query.isFetching}
              loadingContent="Searching patients..."
              rowActions={(patient) => (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    onSelect(patient);
                    onClose();
                  }}
                  leftIcon={<UserCheck className="h-4 w-4" aria-hidden="true" />}
                >
                  Select
                </Button>
              )}
            />
          </div>
        )}

        {hospitalId && canSearch && totalPages > 1 && (
          <Pagination
            currentPage={page + 1}
            totalPages={totalPages}
            disabled={query.isFetching}
            onPageChange={(nextPage) => setPage(nextPage - 1)}
          />
        )}
      </div>
    </Modal>
  );
}
