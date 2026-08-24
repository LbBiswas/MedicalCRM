import { useState } from 'react';
import { Button, Card, Input, Select } from '../../../components/shared';
import {
  LAB_TEST_CATEGORY,
  LABORATORY_SORT_DIRECTIONS,
  LABORATORY_SORT_FIELDS,
} from '../constants';
import type { LabTestCategory, PatientLabHistoryQueryDto } from '../types';

type AbnormalFilter = 'ALL' | 'true' | 'false';

interface PatientLabHistoryFiltersProps {
  readonly filters: PatientLabHistoryQueryDto;
  readonly loading?: boolean;
  readonly onApply: (filters: PatientLabHistoryQueryDto) => void;
  readonly onReset: () => void;
}

const categoryOptions = Object.values(LAB_TEST_CATEGORY).map((category) => ({
  label: category,
  value: category,
}));

export function PatientLabHistoryFilters({
  filters,
  loading = false,
  onApply,
  onReset,
}: PatientLabHistoryFiltersProps) {
  const [dateFrom, setDateFrom] = useState(String(filters.dateFrom ?? ''));
  const [dateTo, setDateTo] = useState(String(filters.dateTo ?? ''));
  const [categoryCode, setCategoryCode] = useState<LabTestCategory | ''>(
    filters.categoryCode ?? ''
  );
  const [doctorId, setDoctorId] = useState(filters.doctorId ?? '');
  const [abnormalFlag, setAbnormalFlag] = useState<AbnormalFilter>(
    filters.abnormalFlag === undefined ? 'ALL' : filters.abnormalFlag ? 'true' : 'false'
  );
  const [sortBy, setSortBy] = useState<NonNullable<PatientLabHistoryQueryDto['sortBy']>>(
    filters.sortBy ?? 'verifiedAt'
  );
  const [sortDirection, setSortDirection] = useState<
    NonNullable<PatientLabHistoryQueryDto['sortDirection']>
  >(filters.sortDirection ?? LABORATORY_SORT_DIRECTIONS.DESC);

  const applyFilters = () => {
    onApply({
      ...filters,
      page: 0,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
      categoryCode: categoryCode || undefined,
      doctorId: doctorId.trim() || undefined,
      abnormalFlag: abnormalFlag === 'ALL' ? undefined : abnormalFlag === 'true',
      sortBy,
      sortDirection,
    });
  };

  return (
    <Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Input
          label="Date From"
          type="date"
          value={dateFrom}
          onChange={(event) => setDateFrom(event.target.value)}
        />
        <Input
          label="Date To"
          type="date"
          value={dateTo}
          onChange={(event) => setDateTo(event.target.value)}
        />
        <Select
          label="Category"
          value={categoryCode}
          placeholder="All categories"
          options={categoryOptions}
          onChange={(event) => setCategoryCode(event.target.value as LabTestCategory | '')}
        />
        <Input
          label="Doctor"
          placeholder="Optional doctor reference"
          value={doctorId}
          onChange={(event) => setDoctorId(event.target.value)}
        />
        <Select
          label="Result Flag"
          value={abnormalFlag}
          options={[
            { label: 'All results', value: 'ALL' },
            { label: 'Abnormal', value: 'true' },
            { label: 'Normal', value: 'false' },
          ]}
          onChange={(event) => setAbnormalFlag(event.target.value as AbnormalFilter)}
        />
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Select
          label="Sort By"
          value={sortBy}
          options={[
            { label: 'Verified At', value: LABORATORY_SORT_FIELDS.VERIFIED_AT },
            { label: 'Published At', value: LABORATORY_SORT_FIELDS.PUBLISHED_AT },
            { label: 'Order Date', value: LABORATORY_SORT_FIELDS.ORDER_DATE },
            { label: 'Test Name', value: LABORATORY_SORT_FIELDS.TEST_NAME },
          ]}
          onChange={(event) =>
            setSortBy(event.target.value as NonNullable<PatientLabHistoryQueryDto['sortBy']>)
          }
        />
        <Select
          label="Sort Direction"
          value={sortDirection}
          options={[
            { label: 'Descending', value: LABORATORY_SORT_DIRECTIONS.DESC },
            { label: 'Ascending', value: LABORATORY_SORT_DIRECTIONS.ASC },
          ]}
          onChange={(event) =>
            setSortDirection(
              event.target.value as NonNullable<PatientLabHistoryQueryDto['sortDirection']>
            )
          }
        />
      </div>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onReset} disabled={loading}>
          Reset
        </Button>
        <Button type="button" onClick={applyFilters} loading={loading}>
          Search
        </Button>
      </div>
    </Card>
  );
}
