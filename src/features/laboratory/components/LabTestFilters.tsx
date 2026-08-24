import { useState } from 'react';
import { Button, Card, Input, Select } from '../../../components/shared';
import { LAB_TEST_CATEGORY } from '../constants';
import type { LabTestCategory, SearchLabTestsDto } from '../types';

type ActiveFilter = 'ALL' | 'true' | 'false';

interface LabTestFiltersProps {
  readonly filters: SearchLabTestsDto;
  readonly loading?: boolean;
  readonly onApply: (filters: SearchLabTestsDto) => void;
  readonly onReset: () => void;
}

const categoryOptions = Object.values(LAB_TEST_CATEGORY).map((category) => ({
  label: category,
  value: category,
}));

export function LabTestFilters({
  filters,
  loading = false,
  onApply,
  onReset,
}: LabTestFiltersProps) {
  const [search, setSearch] = useState(filters.search ?? '');
  const [categoryCode, setCategoryCode] = useState<LabTestCategory | ''>(
    filters.categoryCode ?? ''
  );
  const [departmentId, setDepartmentId] = useState(filters.departmentId ?? '');
  const [active, setActive] = useState<ActiveFilter>(
    filters.active === undefined ? 'ALL' : filters.active ? 'true' : 'false'
  );

  const applyFilters = () => {
    onApply({
      ...filters,
      page: 0,
      search: search.trim() || undefined,
      categoryCode: categoryCode || undefined,
      departmentId: departmentId.trim() || undefined,
      active: active === 'ALL' ? undefined : active === 'true',
    });
  };

  return (
    <Card>
      <div className="grid gap-4 md:grid-cols-4">
        <Input
          label="Search"
          placeholder="Code or test name"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') applyFilters();
          }}
        />
        <Select
          label="Category"
          value={categoryCode}
          placeholder="All categories"
          options={categoryOptions}
          onChange={(event) => setCategoryCode(event.target.value as LabTestCategory | '')}
        />
        <Input
          label="Department"
          placeholder="Optional department reference"
          value={departmentId}
          onChange={(event) => setDepartmentId(event.target.value)}
        />
        <Select
          label="Status"
          value={active}
          options={[
            { label: 'All statuses', value: 'ALL' },
            { label: 'Active', value: 'true' },
            { label: 'Inactive', value: 'false' },
          ]}
          onChange={(event) => setActive(event.target.value as ActiveFilter)}
        />
      </div>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onReset} disabled={loading}>
          Reset
        </Button>
        <Button onClick={applyFilters} loading={loading}>
          Search
        </Button>
      </div>
    </Card>
  );
}
