import { useEffect, useMemo, useState } from 'react';
import DoctorSelector from '../../../components/Common/DoctorSelector';
import PatientSelector from '../../../components/Common/PatientSelector';
import { Button, Card, Input, Select } from '../../../components/shared';
import { useAuth } from '../../../context/useAuth';
import type { DoctorDto, PatientDto } from '../../../types/api';
import { LAB_ORDER_STATUS, LAB_PRIORITY } from '../constants';
import type { LabOrderStatus, LabPriority, SearchLabOrdersDto } from '../types';

interface LabOrderFiltersProps {
  readonly filters: SearchLabOrdersDto;
  readonly loading?: boolean;
  readonly onApply: (filters: SearchLabOrdersDto) => void;
  readonly onReset: () => void;
}

interface LabOrderFilterValues {
  readonly search: string;
  readonly patientId: string;
  readonly doctorId: string;
  readonly status: string;
  readonly priority: string;
  readonly dateFrom: string;
  readonly dateTo: string;
}

const emptyValues: LabOrderFilterValues = {
  search: '',
  patientId: '',
  doctorId: '',
  status: '',
  priority: '',
  dateFrom: '',
  dateTo: '',
};

const toValues = (filters: SearchLabOrdersDto): LabOrderFilterValues => ({
  search: filters.search ?? '',
  patientId: filters.patientId ?? '',
  doctorId: filters.doctorId ?? '',
  status: filters.status ?? '',
  priority: filters.priority ?? '',
  dateFrom: typeof filters.dateFrom === 'string' ? filters.dateFrom.slice(0, 10) : '',
  dateTo: typeof filters.dateTo === 'string' ? filters.dateTo.slice(0, 10) : '',
});

const trimOptional = (value: string) => {
  const trimmed = value.trim();
  return trimmed || undefined;
};

export function LabOrderFilters({
  filters,
  loading = false,
  onApply,
  onReset,
}: LabOrderFiltersProps) {
  const { user } = useAuth();
  const hospitalId = user?.hospitals?.[0]?.hospitalId ?? sessionStorage.getItem('hospitalId') ?? '';
  const [values, setValues] = useState<LabOrderFilterValues>(() => toValues(filters));
  const [selectedPatient, setSelectedPatient] = useState<PatientDto | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorDto | null>(null);

  useEffect(() => {
    setValues(toValues(filters));
  }, [filters]);

  const statusOptions = useMemo(
    () =>
      Object.values(LAB_ORDER_STATUS).map((status) => ({
        label: status.replaceAll('_', ' '),
        value: status,
      })),
    []
  );
  const priorityOptions = useMemo(
    () => Object.values(LAB_PRIORITY).map((priority) => ({ label: priority, value: priority })),
    []
  );

  const setValue = (key: keyof LabOrderFilterValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const apply = () => {
    onApply({
      ...filters,
      search: trimOptional(values.search),
      patientId: selectedPatient?.id,
      doctorId: selectedDoctor?.id,
      status: values.status ? (values.status as LabOrderStatus) : undefined,
      priority: values.priority ? (values.priority as LabPriority) : undefined,
      dateFrom: trimOptional(values.dateFrom),
      dateTo: trimOptional(values.dateTo),
      page: 0,
    });
  };

  const reset = () => {
    setValues(emptyValues);
    setSelectedPatient(null);
    setSelectedDoctor(null);
    onReset();
  };

  return (
    <Card shadow>
      <div className="grid gap-4 lg:grid-cols-4">
        <Input
          label="Search"
          value={values.search}
          placeholder="Order number or supported search"
          onChange={(event) => setValue('search', event.target.value)}
          disabled={loading}
        />
        <PatientSelector
          value={selectedPatient}
          onSelect={setSelectedPatient}
          hospitalId={hospitalId}
          disabled={loading || !hospitalId}
          placeholder="Search patient ID or name"
        />
        <DoctorSelector
          value={selectedDoctor}
          onSelect={setSelectedDoctor}
          hospitalId={hospitalId}
          disabled={loading || !hospitalId}
          placeholder="Search doctor ID or name"
        />
        <Select
          label="Status"
          placeholder="All statuses"
          options={statusOptions}
          value={values.status}
          onChange={(event) => setValue('status', event.target.value)}
          disabled={loading}
        />
        <Select
          label="Priority"
          placeholder="All priorities"
          options={priorityOptions}
          value={values.priority}
          onChange={(event) => setValue('priority', event.target.value)}
          disabled={loading}
        />
        <Input
          label="Date From"
          type="date"
          value={values.dateFrom}
          onChange={(event) => setValue('dateFrom', event.target.value)}
          disabled={loading}
        />
        <Input
          label="Date To"
          type="date"
          value={values.dateTo}
          onChange={(event) => setValue('dateTo', event.target.value)}
          disabled={loading}
        />
        <div className="flex items-end gap-2">
          <Button type="button" onClick={apply} loading={loading}>
            Search
          </Button>
          <Button type="button" variant="secondary" onClick={reset} disabled={loading}>
            Reset
          </Button>
        </div>
      </div>
    </Card>
  );
}
