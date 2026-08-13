import { Search, X } from 'lucide-react';
import { Button, Input, Select } from '../../../components/shared';
import {
  BILLING_SERVICE_VERSION_SORT_DIRECTIONS,
  BILLING_SERVICE_VERSION_SORT_FIELDS,
} from '../constants';
import type {
  BillingServiceVersionSortDirection,
  BillingServiceVersionSortField,
  SearchBillingServiceVersionsDto,
} from '../types';

interface BillingServiceSearchFormProps {
  readonly disabled?: boolean;
  readonly onChange: (nextParams: Partial<SearchBillingServiceVersionsDto>) => void;
  readonly onReset: () => void;
  readonly params: SearchBillingServiceVersionsDto;
}

const sortFieldOptions = [
  { label: 'Service Name', value: BILLING_SERVICE_VERSION_SORT_FIELDS.SERVICE_NAME },
  { label: 'Service Code', value: BILLING_SERVICE_VERSION_SORT_FIELDS.SERVICE_CODE },
  { label: 'Category', value: BILLING_SERVICE_VERSION_SORT_FIELDS.CATEGORY },
  { label: 'Price', value: BILLING_SERVICE_VERSION_SORT_FIELDS.PRICE },
  { label: 'Effective From', value: BILLING_SERVICE_VERSION_SORT_FIELDS.EFFECTIVE_FROM },
];

const sortDirectionOptions = [
  { label: 'Ascending', value: BILLING_SERVICE_VERSION_SORT_DIRECTIONS.ASC },
  { label: 'Descending', value: BILLING_SERVICE_VERSION_SORT_DIRECTIONS.DESC },
];

export function BillingServiceSearchForm({
  disabled = false,
  onChange,
  onReset,
  params,
}: BillingServiceSearchFormProps) {
  return (
    <div
      className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(140px,0.4fr)_minmax(150px,0.45fr)_minmax(130px,0.35fr)]"
      role="search"
      aria-label="Billing service search filters"
    >
      <Input
        id="billing-service-search"
        label="Search"
        value={params.search ?? ''}
        onChange={(event) => onChange({ page: 0, search: event.target.value })}
        placeholder="Service name or code"
        disabled={disabled}
      />
      <Input
        id="billing-service-category"
        label="Category"
        value={params.category ?? ''}
        onChange={(event) => onChange({ category: event.target.value, page: 0 })}
        placeholder="Optional"
        disabled={disabled}
      />
      <Select
        id="billing-service-sort-by"
        label="Sort By"
        value={params.sortBy}
        onChange={(event) =>
          onChange({ page: 0, sortBy: event.target.value as BillingServiceVersionSortField })
        }
        options={sortFieldOptions}
        disabled={disabled}
      />
      <Select
        id="billing-service-sort-direction"
        label="Direction"
        value={params.sortDirection}
        onChange={(event) =>
          onChange({
            page: 0,
            sortDirection: event.target.value as BillingServiceVersionSortDirection,
          })
        }
        options={sortDirectionOptions}
        disabled={disabled}
      />
      <div className="flex flex-wrap items-end gap-2 md:col-span-4">
        <Button
          type="button"
          disabled={disabled}
          onClick={() => onChange({ page: 0 })}
          leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
        >
          Search
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={disabled}
          onClick={onReset}
          leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}
