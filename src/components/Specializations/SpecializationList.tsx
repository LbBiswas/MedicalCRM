import { useCallback, useEffect, useMemo, useState } from 'react';
import { Edit, Plus, RefreshCw, Search, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Badge,
  Button,
  Card,
  CardBody,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Select,
  Skeleton,
  notifyError,
  notifySuccess,
} from '../shared';
import type { DataTableColumn } from '../shared/DataTable';
import { useAuth } from '../../context/useAuth';
import { hasPermission } from '../../utils/permissions';
import {
  createSpecializationMaster,
  deleteSpecializationMaster,
  searchDepartments,
  searchSpecializations,
  updateSpecializationMaster,
  updateSpecializationStatus,
} from '../../services/api';
import type {
  CreateSpecializationPayload,
  DepartmentDto,
  SpecializationDto,
  SpecializationSearchParams,
  SpecializationStatus,
  UpdateSpecializationPayload,
} from '../../types/api';
import SpecializationForm from './SpecializationForm';

const SPECIALIZATION_PERMISSIONS = {
  READ: 'specializations.read',
  CREATE: 'specializations.create',
  UPDATE: 'specializations.update',
  DELETE: 'specializations.delete',
} as const;

type SortField = NonNullable<SpecializationSearchParams['sortBy']>;
type SortDirection = NonNullable<SpecializationSearchParams['sortDirection']>;

interface ConfirmState {
  readonly type: 'status' | 'delete';
  readonly specialization: SpecializationDto;
}

interface ApiErrorLike {
  readonly response?: {
    readonly data?: {
      readonly message?: string;
      readonly code?: string;
    };
  };
  readonly message?: string;
}

const getErrorMessage = (error: unknown, fallback: string): string => {
  const apiError = error as ApiErrorLike;
  return apiError.response?.data?.message ?? apiError.message ?? fallback;
};

const getSpecializationName = (specialization: SpecializationDto): string =>
  specialization.name ?? specialization.speciality ?? specialization.nameSpecialization ?? '-';
const getSpecializationStatus = (specialization: SpecializationDto): SpecializationStatus =>
  specialization.status ?? (specialization.active === false ? 'INACTIVE' : 'ACTIVE');
const formatDate = (value?: string): string => (value ? new Date(value).toLocaleDateString() : '-');

const buildSpecializationQueryKey = (params: SpecializationSearchParams) =>
  ['specializations', 'mdm', params] as const;
const activeDepartmentsQueryKey = ['departments', 'mdm', 'active-options'] as const;

export default function SpecializationList() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const canRead = hasPermission(user, SPECIALIZATION_PERMISSIONS.READ);
  const canCreate = hasPermission(user, SPECIALIZATION_PERMISSIONS.CREATE);
  const canUpdate = hasPermission(user, SPECIALIZATION_PERMISSIONS.UPDATE);
  const canDelete = hasPermission(user, SPECIALIZATION_PERMISSIONS.DELETE);

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<SpecializationStatus | ''>('');
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [sortBy, setSortBy] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [formOpen, setFormOpen] = useState(false);
  const [editingSpecialization, setEditingSpecialization] = useState<SpecializationDto | null>(
    null
  );
  const [formError, setFormError] = useState<string | undefined>();
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearchTerm(searchTerm.trim());
      setPage(0);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  const queryParams = useMemo<SpecializationSearchParams>(
    () => ({
      page,
      size,
      sortBy,
      sortDirection,
      search: debouncedSearchTerm || undefined,
      departmentId: departmentFilter || undefined,
      status: statusFilter || undefined,
    }),
    [debouncedSearchTerm, departmentFilter, page, size, sortBy, sortDirection, statusFilter]
  );

  const specializationsQuery = useQuery({
    queryKey: buildSpecializationQueryKey(queryParams),
    queryFn: () => searchSpecializations(queryParams),
    enabled: canRead,
  });

  const departmentsQuery = useQuery({
    queryKey: activeDepartmentsQueryKey,
    queryFn: () =>
      searchDepartments({
        status: 'ACTIVE',
        page: 0,
        size: 100,
        sortBy: 'name',
        sortDirection: 'asc',
      }),
    enabled: canRead,
  });

  const departments = departmentsQuery.data?.content ?? [];
  const departmentOptions = departments.map((department) => ({
    value: department.id,
    label: department.name,
  }));

  const invalidateSpecializationQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['specializations'] });
  };

  const createMutation = useMutation({
    mutationFn: createSpecializationMaster,
    onSuccess: () => {
      notifySuccess('Specialization created successfully');
      setFormOpen(false);
      setFormError(undefined);
      invalidateSpecializationQueries();
    },
    onError: (error) => setFormError(getErrorMessage(error, 'Failed to create specialization')),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      readonly id: string;
      readonly payload: UpdateSpecializationPayload;
    }) => updateSpecializationMaster(id, payload),
    onSuccess: () => {
      notifySuccess('Specialization updated successfully');
      setFormOpen(false);
      setEditingSpecialization(null);
      setFormError(undefined);
      invalidateSpecializationQueries();
    },
    onError: (error) => setFormError(getErrorMessage(error, 'Failed to update specialization')),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { readonly id: string; readonly status: SpecializationStatus }) =>
      updateSpecializationStatus(id, { status }),
    onSuccess: () => {
      notifySuccess('Specialization status updated');
      setConfirmState(null);
      invalidateSpecializationQueries();
    },
    onError: (error) =>
      notifyError(getErrorMessage(error, 'Failed to update specialization status')),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSpecializationMaster,
    onSuccess: () => {
      notifySuccess('Specialization deleted successfully');
      setConfirmState(null);
      invalidateSpecializationQueries();
    },
    onError: (error) => notifyError(getErrorMessage(error, 'Failed to delete specialization')),
  });

  const handleSort = useCallback(
    (field: SortField) => {
      setPage(0);
      if (sortBy === field) {
        setSortDirection((current) => (current === 'asc' ? 'desc' : 'asc'));
        return;
      }
      setSortBy(field);
      setSortDirection('asc');
    },
    [sortBy]
  );

  const renderSortableHeader = useCallback(
    (label: string, field: SortField) => (
      <button
        type="button"
        onClick={() => handleSort(field)}
        className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-gray-600 hover:text-gray-900"
        aria-label={`Sort by ${label}`}
      >
        {label}
        {sortBy === field && <span aria-hidden="true">{sortDirection === 'asc' ? '↑' : '↓'}</span>}
      </button>
    ),
    [handleSort, sortBy, sortDirection]
  );

  const columns = useMemo<readonly DataTableColumn<SpecializationDto>[]>(
    () => [
      {
        id: 'department',
        header: 'Department',
        cell: (specialization) => specialization.departmentDTO?.name ?? '-',
      },
      {
        id: 'specialization',
        header: renderSortableHeader('Specialization', 'name'),
        cell: (specialization) => (
          <span className="font-medium text-gray-900">{getSpecializationName(specialization)}</span>
        ),
      },
      {
        id: 'status',
        header: 'Status',
        cell: (specialization) => {
          const status = getSpecializationStatus(specialization);
          return <Badge variant={status === 'ACTIVE' ? 'success' : 'warning'}>{status}</Badge>;
        },
      },
      {
        id: 'createdAt',
        header: renderSortableHeader('Created Date', 'createdAt'),
        cell: (specialization) => formatDate(specialization.createdAt),
      },
      {
        id: 'updatedAt',
        header: 'Updated Date',
        cell: (specialization) => formatDate(specialization.updatedAt),
      },
    ],
    [renderSortableHeader]
  );

  const handleFormSubmit = (payload: CreateSpecializationPayload | UpdateSpecializationPayload) => {
    setFormError(undefined);
    if (editingSpecialization) {
      updateMutation.mutate({ id: editingSpecialization.id, payload });
      return;
    }
    createMutation.mutate(payload as CreateSpecializationPayload);
  };

  const handleConfirm = () => {
    if (!confirmState) return;
    if (confirmState.type === 'delete') {
      deleteMutation.mutate(confirmState.specialization.id);
      return;
    }
    const currentStatus = getSpecializationStatus(confirmState.specialization);
    statusMutation.mutate({
      id: confirmState.specialization.id,
      status: currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
    });
  };

  const resetFilters = () => {
    setSearchTerm('');
    setDebouncedSearchTerm('');
    setDepartmentFilter('');
    setStatusFilter('');
    setSortBy('name');
    setSortDirection('asc');
    setPage(0);
  };

  if (!canRead) {
    return (
      <div className="p-6">
        <ErrorState
          title="Access denied"
          message="You do not have permission to view doctor specializations."
        />
      </div>
    );
  }

  const pageData = specializationsQuery.data;
  const specializations = pageData?.content ?? [];
  const totalPages = pageData?.totalPages ?? 1;
  const totalElements = pageData?.totalElements ?? 0;
  const formLoading = createMutation.isPending || updateMutation.isPending;
  const confirmLoading = statusMutation.isPending || deleteMutation.isPending;

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">Administration / Master Data</p>
          <h1 className="text-2xl font-bold text-gray-900">Doctor Specializations</h1>
          <p className="text-gray-600">Manage doctor specialization master records.</p>
        </div>
        {canCreate && (
          <Button
            onClick={() => {
              setEditingSpecialization(null);
              setFormError(undefined);
              setFormOpen(true);
            }}
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            Create Specialization
          </Button>
        )}
      </div>

      <Card>
        <CardBody>
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(220px,1fr)_220px_180px_160px_160px_auto]">
            <Input
              label="Search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Specialization"
              prefix={<Search className="h-4 w-4" aria-hidden="true" />}
            />
            <Select
              label="Department"
              value={departmentFilter}
              onChange={(event) => {
                setDepartmentFilter(event.target.value);
                setPage(0);
              }}
              placeholder={
                departmentsQuery.isLoading ? 'Loading departments...' : 'All departments'
              }
              options={departmentOptions}
              disabled={departmentsQuery.isLoading}
            />
            <Select
              label="Status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as SpecializationStatus | '');
                setPage(0);
              }}
              placeholder="All statuses"
              options={[
                { value: 'ACTIVE', label: 'Active' },
                { value: 'INACTIVE', label: 'Inactive' },
              ]}
            />
            <Select
              label="Sort By"
              value={sortBy}
              onChange={(event) => {
                setSortBy(event.target.value as SortField);
                setPage(0);
              }}
              options={[
                { value: 'name', label: 'Specialization' },
                { value: 'createdAt', label: 'Created Date' },
              ]}
            />
            <Select
              label="Direction"
              value={sortDirection}
              onChange={(event) => {
                setSortDirection(event.target.value as SortDirection);
                setPage(0);
              }}
              options={[
                { value: 'asc', label: 'Ascending' },
                { value: 'desc', label: 'Descending' },
              ]}
            />
            <div className="flex items-end">
              <Button
                variant="secondary"
                onClick={resetFilters}
                leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
              >
                Reset
              </Button>
            </div>
          </div>
          {departmentsQuery.error && (
            <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              Department filter unavailable.{' '}
              <button
                type="button"
                className="font-medium underline"
                onClick={() => departmentsQuery.refetch()}
              >
                Retry
              </button>
            </div>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardBody className="space-y-4">
          <DataTable
            columns={columns}
            data={specializations}
            getRowKey={(specialization) => specialization.id}
            loading={specializationsQuery.isLoading}
            loadingContent={<Skeleton lines={6} />}
            emptyContent={
              <EmptyState
                title="No specializations found."
                description="Try adjusting search or filters."
              />
            }
            errorContent={
              specializationsQuery.error ? (
                <ErrorState
                  title="Specializations unavailable"
                  message={getErrorMessage(
                    specializationsQuery.error,
                    'Unable to load specializations.'
                  )}
                  onRetry={() => specializationsQuery.refetch()}
                />
              ) : undefined
            }
            rowActions={(specialization) => (
              <div className="flex justify-end gap-2">
                {canUpdate && (
                  <>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setEditingSpecialization(specialization);
                        setFormError(undefined);
                        setFormOpen(true);
                      }}
                      leftIcon={<Edit className="h-4 w-4" aria-hidden="true" />}
                      aria-label={`Edit ${getSpecializationName(specialization)}`}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setConfirmState({ type: 'status', specialization })}
                      leftIcon={
                        getSpecializationStatus(specialization) === 'ACTIVE' ? (
                          <ToggleLeft className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ToggleRight className="h-4 w-4" aria-hidden="true" />
                        )
                      }
                      aria-label={`${getSpecializationStatus(specialization) === 'ACTIVE' ? 'Deactivate' : 'Activate'} ${getSpecializationName(specialization)}`}
                    >
                      {getSpecializationStatus(specialization) === 'ACTIVE'
                        ? 'Deactivate'
                        : 'Activate'}
                    </Button>
                  </>
                )}
                {canDelete && (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => setConfirmState({ type: 'delete', specialization })}
                    leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                    aria-label={`Delete ${getSpecializationName(specialization)}`}
                  >
                    Delete
                  </Button>
                )}
              </div>
            )}
          />

          <div className="flex flex-col gap-3 border-t border-gray-200 pt-4 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-gray-600">
              Showing {specializations.length} of {totalElements} specializations
            </p>
            <Pagination
              currentPage={page}
              totalPages={Math.max(1, totalPages)}
              onPageChange={setPage}
              disabled={specializationsQuery.isFetching}
            />
          </div>
        </CardBody>
      </Card>

      <SpecializationForm
        open={formOpen}
        specialization={editingSpecialization}
        departments={departments}
        departmentsLoading={departmentsQuery.isLoading}
        departmentsError={
          departmentsQuery.error
            ? getErrorMessage(departmentsQuery.error, 'Unable to load active departments.')
            : undefined
        }
        loading={formLoading}
        serverError={formError}
        onRetryDepartments={() => departmentsQuery.refetch()}
        onSubmit={handleFormSubmit}
        onCancel={() => {
          setFormOpen(false);
          setEditingSpecialization(null);
          setFormError(undefined);
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={
          confirmState?.type === 'delete'
            ? 'Delete specialization?'
            : 'Update specialization status?'
        }
        description={
          confirmState?.type === 'delete'
            ? 'This will soft delete the specialization. Specializations assigned to doctors cannot be deleted.'
            : `This will ${getSpecializationStatus(confirmState?.specialization ?? ({} as SpecializationDto)) === 'ACTIVE' ? 'deactivate' : 'activate'} the specialization.`
        }
        confirmText={confirmState?.type === 'delete' ? 'Delete' : 'Confirm'}
        loading={confirmLoading}
        onCancel={() => setConfirmState(null)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
