import { DataTable, EmptyState, ErrorState, Spinner } from '../../../components/shared';
import type { DataTableColumn } from '../../../components/shared/DataTable/DataTable.types';
import type { BillingServiceVersionLookupDto } from '../types';
import { formatChargeSheetCurrency } from '../utils';
import { BillingServiceRow } from './BillingServiceRow';

interface BillingServiceResultsTableProps {
  readonly error?: string;
  readonly loading?: boolean;
  readonly onRetry: () => void;
  readonly onSelect: (service: BillingServiceVersionLookupDto) => void;
  readonly services: readonly BillingServiceVersionLookupDto[];
}

const columns: readonly DataTableColumn<BillingServiceVersionLookupDto>[] = [
  {
    id: 'serviceName',
    header: 'Service',
    cell: (service) => (
      <div>
        <p className="font-medium text-gray-900">{service.serviceName}</p>
        <p className="text-xs text-gray-500">{service.serviceCode}</p>
      </div>
    ),
  },
  { id: 'category', header: 'Category', cell: (service) => service.category },
  { id: 'price', header: 'Price', cell: (service) => formatChargeSheetCurrency(service.price) },
  { id: 'unit', header: 'Unit', cell: (service) => service.unit },
  {
    id: 'version',
    header: 'Version',
    cell: (service) => `v${service.versionNumber}`,
  },
  {
    id: 'effective',
    header: 'Effective From',
    cell: (service) => service.effectiveFrom,
  },
];

export function BillingServiceResultsTable({
  error,
  loading = false,
  onRetry,
  onSelect,
  services,
}: BillingServiceResultsTableProps) {
  return (
    <DataTable
      aria-label="Billing service search results"
      columns={columns}
      data={services}
      getRowKey={(service) => service.serviceVersionId}
      loading={loading}
      loadingContent={
        <span className="inline-flex items-center gap-2">
          <Spinner size="sm" /> Loading services
        </span>
      }
      emptyContent={
        <EmptyState
          title="No services found"
          description="Try a different service name, code, or category."
        />
      }
      errorContent={
        error ? (
          <ErrorState title="Unable to load services" description={error} onRetry={onRetry} />
        ) : undefined
      }
      rowActions={(service) => <BillingServiceRow service={service} onSelect={onSelect} />}
    />
  );
}
