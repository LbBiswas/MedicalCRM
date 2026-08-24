import type { FormEvent } from 'react';
import { useState } from 'react';
import { Eye, Plus, Search, X } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Badge,
  Button,
  DataTable,
  Dialog,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Select,
  Skeleton,
} from '../../../components/shared';
import { usePermission } from '../../../hooks/usePermission';
import { normalizeApiError } from '../../../services/apiError';
import {
  BILLING_CATALOG_DEFAULT_SEARCH,
  BILLING_CATALOG_STATUS,
  BILLING_PERMISSIONS,
  BILLING_ROUTES,
} from '../constants';
import { useBillingServices, useCreateBillingService } from '../hooks';
import type { BillingCatalogStatus, BillingServiceManagementDto } from '../types';
import { formatCatalogCurrency, formatCatalogDate, getCatalogStatusVariant } from '../utils';

const statusOptions = [
  { label: 'All statuses', value: '' },
  ...Object.values(BILLING_CATALOG_STATUS).map((status) => ({ label: status, value: status })),
];

const sortOptions = [
  { label: 'Service Name', value: 'serviceName' },
  { label: 'Service Code', value: 'serviceCode' },
  { label: 'Category', value: 'category' },
  { label: 'Created Date', value: 'createdAt' },
  { label: 'Last Updated', value: 'updatedAt' },
];

const categoryPages: Record<
  string,
  { readonly category: string; readonly title: string; readonly description: string }
> = {
  radiology: {
    category: 'RADIOLOGY',
    title: 'Radiology Billing Services',
    description: 'Manage Radiology service catalog records and governed price versions.',
  },
  laboratory: {
    category: 'LABORATORY',
    title: 'Laboratory Billing Services',
    description: 'Manage Laboratory service catalog records and governed price versions.',
  },
  consultation: {
    category: 'CONSULTATION',
    title: 'Consultation Billing Services',
    description: 'Manage Consultation service catalog records and governed price versions.',
  },
  pharmacy: {
    category: 'PHARMACY',
    title: 'Pharmacy Billing Services',
    description: 'Manage Pharmacy service catalog records and governed price versions.',
  },
  room: {
    category: 'ROOM',
    title: 'Room Billing Services',
    description: 'Manage Room and bed service catalog records and governed price versions.',
  },
  procedure: {
    category: 'PROCEDURE',
    title: 'Procedure Billing Services',
    description: 'Manage Procedure service catalog records and governed price versions.',
  },
  nursing: {
    category: 'NURSING',
    title: 'Nursing Billing Services',
    description: 'Manage Nursing service catalog records and governed price versions.',
  },
};

const categoryPagesByCategory = Object.values(categoryPages).reduce<
  Record<string, { readonly category: string; readonly title: string; readonly description: string }>
>((accumulator, page) => {
  accumulator[page.category] = page;
  return accumulator;
}, {});

function CreateBillingServiceDialog({
  defaultCategory,
  lockedCategory,
  onClose,
  open,
}: {
  readonly defaultCategory?: string;
  readonly lockedCategory?: boolean;
  readonly onClose: () => void;
  readonly open: boolean;
}) {
  const navigate = useNavigate();
  const createMutation = useCreateBillingService();
  const [serviceCode, setServiceCode] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [category, setCategory] = useState(defaultCategory ?? '');
  const [formError, setFormError] = useState<string | undefined>();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(undefined);
    createMutation.mutate(
      {
        serviceCode: serviceCode.trim().toUpperCase(),
        serviceName: serviceName.trim(),
        category: category.trim().toUpperCase(),
      },
      {
        onSuccess: (service) => {
          onClose();
          navigate(BILLING_ROUTES.SERVICE_DETAIL(service.serviceCode));
        },
        onError: (error) => setFormError(normalizeApiError(error).message),
      }
    );
  };

  return (
    <Dialog open={open} onClose={onClose} title="Create Billing Service">
      <form className="space-y-4" onSubmit={submit}>
        {formError && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{formError}</div>
        )}
        <Input
          label="Service Code"
          value={serviceCode}
          onChange={(event) => setServiceCode(event.target.value)}
          placeholder="BILL-RAD-MRI"
          required
        />
        <Input
          label="Service Name"
          value={serviceName}
          onChange={(event) => setServiceName(event.target.value)}
          placeholder="MRI Brain"
          required
        />
        <Input
          label="Category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          placeholder={defaultCategory ?? 'RADIOLOGY'}
          disabled={lockedCategory}
          required
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={createMutation.isPending}>
            Save Service
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default function BillingServicesPage({ categoryKey }: { readonly categoryKey?: string } = {}) {
  const navigate = useNavigate();
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryPageKey = categoryKey ?? categorySlug;
  const queryCategory = searchParams.get('category')?.trim().toUpperCase() ?? '';
  const categoryPage = categoryPageKey
    ? categoryPages[categoryPageKey]
    : categoryPagesByCategory[queryCategory];
  const lockedCategory = categoryPage?.category;
  const initialCategory = lockedCategory ?? queryCategory;
  const canCreate = usePermission(BILLING_PERMISSIONS.SERVICES_CREATE);
  const canRead = usePermission(BILLING_PERMISSIONS.SERVICES_READ);
  const [createOpen, setCreateOpen] = useState(false);
  const [draftSearch, setDraftSearch] = useState('');
  const [draftCategory, setDraftCategory] = useState(initialCategory);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [status, setStatus] = useState<BillingCatalogStatus | undefined>();
  const [sortBy, setSortBy] = useState(BILLING_CATALOG_DEFAULT_SEARCH.sortBy);
  const [sortDirection, setSortDirection] = useState(BILLING_CATALOG_DEFAULT_SEARCH.sortDirection);
  const [page, setPage] = useState(0);
  const [size] = useState(BILLING_CATALOG_DEFAULT_SEARCH.size);

  const query = useBillingServices({ category, page, search, size, sortBy, sortDirection, status });
  const rows = (query.data?.content ?? []).filter((row) =>
    lockedCategory ? row.category === lockedCategory : true
  );
  const currentPage = (query.data?.page ?? page) + 1;
  const totalPages = query.data?.totalPages ?? 0;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextCategory = draftCategory.trim().toUpperCase();
    setPage(0);
    setSearch(draftSearch);
    setCategory(lockedCategory ?? nextCategory);
    if (!lockedCategory) setSearchParams(nextCategory ? { category: nextCategory } : {});
  };

  const reset = () => {
    setDraftSearch('');
    setDraftCategory(lockedCategory ?? '');
    setSearch('');
    setCategory(lockedCategory ?? '');
    if (!lockedCategory) setSearchParams({});
    setStatus(undefined);
    setSortBy(BILLING_CATALOG_DEFAULT_SEARCH.sortBy);
    setSortDirection(BILLING_CATALOG_DEFAULT_SEARCH.sortDirection);
    setPage(0);
  };

  return (
    <section className="space-y-6" aria-labelledby="billing-services-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing / Catalog</p>
          <h2 id="billing-services-title" className="mt-1 text-2xl font-bold text-gray-900">
            {categoryPage?.title ?? 'Billing Services'}
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-gray-600">
            {categoryPage?.description ??
              'Manage Billing-owned service catalog records and create draft pricing versions for governed approval.'}
          </p>
        </div>
        {canCreate && (
          <Button
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setCreateOpen(true)}
          >
            Create Service
          </Button>
        )}
      </div>

      <form
        className="grid gap-3 rounded-lg border border-gray-200 bg-white p-4 md:grid-cols-5"
        onSubmit={submit}
        aria-label="Billing service search"
      >
        <Input
          label="Search"
          value={draftSearch}
          onChange={(event) => setDraftSearch(event.target.value)}
          placeholder="Service code or name"
        />
        <Input
          label="Category"
          value={draftCategory}
          onChange={(event) => setDraftCategory(event.target.value)}
          placeholder={lockedCategory ?? 'RADIOLOGY'}
          disabled={Boolean(lockedCategory)}
        />
        <Select
          label="Status"
          value={status ?? ''}
          onChange={(event) => {
            setStatus((event.target.value || undefined) as BillingCatalogStatus | undefined);
            setPage(0);
          }}
          options={statusOptions}
        />
        <Select
          label="Sort"
          value={sortBy}
          onChange={(event) => {
            setSortBy(event.target.value as typeof sortBy);
            setPage(0);
          }}
          options={sortOptions}
        />
        <div className="flex items-end gap-2">
          <Button type="submit" leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}>
            Search
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={reset}
            leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
          >
            Reset
          </Button>
        </div>
      </form>

      <div className="rounded-lg border border-gray-200 bg-white">
        <DataTable
          aria-label="Billing services"
          data={rows}
          getRowKey={(row) => row.serviceCode}
          loading={query.isLoading}
          loadingContent={<Skeleton className="mx-auto h-8 w-48" />}
          emptyContent={
            <EmptyState
              title="No billing services found"
              description="Create a Billing Service to start catalog version management."
            />
          }
          errorContent={
            query.isError ? (
              <ErrorState
                title="Unable to load billing services"
                description={
                  query.error instanceof Error ? query.error.message : 'The request failed.'
                }
                onRetry={() => void query.refetch()}
              />
            ) : undefined
          }
          columns={[
            {
              id: 'serviceCode',
              header: 'Service Code',
              cell: (row) => <span className="font-semibold text-blue-700">{row.serviceCode}</span>,
            },
            { id: 'serviceName', header: 'Service Name', cell: (row) => row.serviceName },
            { id: 'category', header: 'Category', cell: (row) => row.category },
            {
              id: 'status',
              header: 'Status',
              cell: (row) => (
                <Badge variant={getCatalogStatusVariant(row.status)}>{row.status}</Badge>
              ),
            },
            {
              id: 'latest',
              header: 'Latest Version',
              cell: (row) =>
                row.latestVersion
                  ? `v${row.latestVersion.versionNumber} ${formatCatalogCurrency(row.latestVersion.price)}`
                  : 'No versions',
            },
            {
              id: 'effective',
              header: 'Effective From',
              cell: (row) => formatCatalogDate(row.latestVersion?.effectiveFrom),
            },
          ]}
          rowActions={(row: BillingServiceManagementDto) =>
            canRead ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => navigate(BILLING_ROUTES.SERVICE_DETAIL(row.serviceCode))}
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
      <CreateBillingServiceDialog
        defaultCategory={lockedCategory}
        lockedCategory={Boolean(lockedCategory)}
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </section>
  );
}
