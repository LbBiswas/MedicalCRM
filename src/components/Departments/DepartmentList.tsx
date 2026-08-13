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
  createDepartmentMaster,
  deleteDepartmentMaster,
  searchDepartments,
  updateDepartmentMaster,
  updateDepartmentStatus,
} from '../../services/api';
import type {
  CreateDepartmentPayload,
  DepartmentDto,
  DepartmentSearchParams,
  DepartmentStatus,
  UpdateDepartmentPayload,
} from '../../types/api';
import DepartmentForm from './DepartmentForm';

const DEPARTMENT_PERMISSIONS = {
  READ: 'departments.read',
  CREATE: 'departments.create',
  UPDATE: 'departments.update',
  DELETE: 'departments.delete',
} as const;

type SortField = NonNullable<DepartmentSearchParams['sortBy']>;
type SortDirection = NonNullable<DepartmentSearchParams['sortDirection']>;

interface ConfirmState {
  readonly type: 'status' | 'delete';
  readonly department: DepartmentDto;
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

const getDepartmentCode = (department: DepartmentDto): string =>
  department.code ?? department.deptCode;
const getDepartmentStatus = (department: DepartmentDto): DepartmentStatus =>
  department.status ?? (department.active ? 'ACTIVE' : 'INACTIVE');
const formatDate = (value?: string): string => (value ? new Date(value).toLocaleDateString() : '-');

const buildQueryKey = (params: DepartmentSearchParams) => ['departments', 'mdm', params] as const;

export default function DepartmentList() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const canRead = hasPermission(user, DEPARTMENT_PERMISSIONS.READ);
  const canCreate = hasPermission(user, DEPARTMENT_PERMISSIONS.CREATE);
  const canUpdate = hasPermission(user, DEPARTMENT_PERMISSIONS.UPDATE);
  const canDelete = hasPermission(user, DEPARTMENT_PERMISSIONS.DELETE);

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<DepartmentStatus | ''>('');
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [sortBy, setSortBy] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [formOpen, setFormOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<DepartmentDto | null>(null);
  const [formError, setFormError] = useState<string | undefined>();
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearchTerm(searchTerm.trim());
      setPage(0);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  const queryParams = useMemo<DepartmentSearchParams>(
    () => ({
      page,
      size,
      sortBy,
      sortDirection,
      search: debouncedSearchTerm || undefined,
      status: statusFilter || undefined,
    }),
    [debouncedSearchTerm, page, size, sortBy, sortDirection, statusFilter]
  );

  const departmentsQuery = useQuery({
    queryKey: buildQueryKey(queryParams),
    queryFn: () => searchDepartments(queryParams),
    enabled: canRead,
  });

  const invalidateDepartmentQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['departments'] });
  };

  const createMutation = useMutation({
    mutationFn: createDepartmentMaster,
    onSuccess: () => {
      notifySuccess('Department created successfully');
      setFormOpen(false);
      setFormError(undefined);
      invalidateDepartmentQueries();
    },
    onError: (error) => setFormError(getErrorMessage(error, 'Failed to create department')),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      readonly id: string;
      readonly payload: UpdateDepartmentPayload;
    }) => updateDepartmentMaster(id, payload),
    onSuccess: () => {
      notifySuccess('Department updated successfully');
      setFormOpen(false);
      setEditingDepartment(null);
      setFormError(undefined);
      invalidateDepartmentQueries();
    },
    onError: (error) => setFormError(getErrorMessage(error, 'Failed to update department')),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { readonly id: string; readonly status: DepartmentStatus }) =>
      updateDepartmentStatus(id, { status }),
    onSuccess: () => {
      notifySuccess('Department status updated');
      setConfirmState(null);
      invalidateDepartmentQueries();
    },
    onError: (error) => notifyError(getErrorMessage(error, 'Failed to update department status')),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteDepartmentMaster,
    onSuccess: () => {
      notifySuccess('Department deleted successfully');
      setConfirmState(null);
      invalidateDepartmentQueries();
    },
    onError: (error) => notifyError(getErrorMessage(error, 'Failed to delete department')),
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

  const columns = useMemo<readonly DataTableColumn<DepartmentDto>[]>(
    () => [
      {
        id: 'code',
        header: renderSortableHeader('Department Code', 'code'),
        cell: (department) => (
          <span className="font-medium text-gray-900">{getDepartmentCode(department)}</span>
        ),
      },
      {
        id: 'name',
        header: renderSortableHeader('Department Name', 'name'),
        cell: (department) => department.name,
      },
      {
        id: 'description',
        header: 'Description',
        cell: (department) => department.description || '-',
      },
      {
        id: 'status',
        header: 'Status',
        cell: (department) => {
          const status = getDepartmentStatus(department);
          return <Badge variant={status === 'ACTIVE' ? 'success' : 'warning'}>{status}</Badge>;
        },
      },
      {
        id: 'createdAt',
        header: renderSortableHeader('Created Date', 'createdAt'),
        cell: (department) => formatDate(department.createdAt),
      },
      {
        id: 'updatedAt',
        header: 'Updated Date',
        cell: (department) => formatDate(department.updatedAt),
      },
    ],
    [renderSortableHeader]
  );

  const handleFormSubmit = (payload: CreateDepartmentPayload | UpdateDepartmentPayload) => {
    setFormError(undefined);
    if (editingDepartment) {
      updateMutation.mutate({ id: editingDepartment.id, payload });
      return;
    }
    createMutation.mutate(payload as CreateDepartmentPayload);
  };

  const handleConfirm = () => {
    if (!confirmState) {
      return;
    }
    if (confirmState.type === 'delete') {
      deleteMutation.mutate(confirmState.department.id);
      return;
    }
    const currentStatus = getDepartmentStatus(confirmState.department);
    statusMutation.mutate({
      id: confirmState.department.id,
      status: currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
    });
  };

  const resetFilters = () => {
    setSearchTerm('');
    setDebouncedSearchTerm('');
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
          message="You do not have permission to view departments."
        />
      </div>
    );
  }

  const pageData = departmentsQuery.data;
  const departments = pageData?.content ?? [];
  const totalPages = pageData?.totalPages ?? 1;
  const totalElements = pageData?.totalElements ?? 0;
  const formLoading = createMutation.isPending || updateMutation.isPending;
  const confirmLoading = statusMutation.isPending || deleteMutation.isPending;

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">Administration / Master Data</p>
          <h1 className="text-2xl font-bold text-gray-900">Departments</h1>
          <p className="text-gray-600">Manage hospital department master records.</p>
        </div>
        {canCreate && (
          <Button
            onClick={() => {
              setEditingDepartment(null);
              setFormError(undefined);
              setFormOpen(true);
            }}
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            Create Department
          </Button>
        )}
      </div>

      <Card>
        <CardBody>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(220px,1fr)_180px_160px_160px_auto]">
            <Input
              label="Search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Code or name"
              prefix={<Search className="h-4 w-4" aria-hidden="true" />}
            />
            <Select
              label="Status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as DepartmentStatus | '');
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
                { value: 'name', label: 'Name' },
                { value: 'code', label: 'Code' },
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
        </CardBody>
      </Card>

      <Card>
        <CardBody className="space-y-4">
          <DataTable
            columns={columns}
            data={departments}
            getRowKey={(department) => department.id}
            loading={departmentsQuery.isLoading}
            loadingContent={<Skeleton lines={6} />}
            emptyContent={
              <EmptyState
                title="No departments found."
                description="Try adjusting search or status filters."
              />
            }
            errorContent={
              departmentsQuery.error ? (
                <ErrorState
                  title="Departments unavailable"
                  message={getErrorMessage(departmentsQuery.error, 'Unable to load departments.')}
                  onRetry={() => departmentsQuery.refetch()}
                />
              ) : undefined
            }
            rowActions={(department) => (
              <div className="flex justify-end gap-2">
                {canUpdate && (
                  <>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setEditingDepartment(department);
                        setFormError(undefined);
                        setFormOpen(true);
                      }}
                      leftIcon={<Edit className="h-4 w-4" aria-hidden="true" />}
                      aria-label={`Edit ${department.name}`}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setConfirmState({ type: 'status', department })}
                      leftIcon={
                        getDepartmentStatus(department) === 'ACTIVE' ? (
                          <ToggleLeft className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ToggleRight className="h-4 w-4" aria-hidden="true" />
                        )
                      }
                      aria-label={`${getDepartmentStatus(department) === 'ACTIVE' ? 'Deactivate' : 'Activate'} ${department.name}`}
                    >
                      {getDepartmentStatus(department) === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                    </Button>
                  </>
                )}
                {canDelete && (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => setConfirmState({ type: 'delete', department })}
                    leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                    aria-label={`Delete ${department.name}`}
                  >
                    Delete
                  </Button>
                )}
              </div>
            )}
          />

          <div className="flex flex-col gap-3 border-t border-gray-200 pt-4 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-gray-600">
              Showing {departments.length} of {totalElements} departments
            </p>
            <Pagination
              currentPage={page}
              totalPages={Math.max(1, totalPages)}
              onPageChange={setPage}
              disabled={departmentsQuery.isFetching}
            />
          </div>
        </CardBody>
      </Card>

      <DepartmentForm
        open={formOpen}
        department={editingDepartment}
        loading={formLoading}
        serverError={formError}
        onSubmit={handleFormSubmit}
        onCancel={() => {
          setFormOpen(false);
          setEditingDepartment(null);
          setFormError(undefined);
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.type === 'delete' ? 'Delete department?' : 'Update department status?'}
        description={
          confirmState?.type === 'delete'
            ? 'This will soft delete the department. Departments referenced by doctors cannot be deleted.'
            : `This will ${getDepartmentStatus(confirmState?.department ?? ({} as DepartmentDto)) === 'ACTIVE' ? 'deactivate' : 'activate'} the department.`
        }
        confirmText={confirmState?.type === 'delete' ? 'Delete' : 'Confirm'}
        loading={confirmLoading}
        onCancel={() => setConfirmState(null)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
