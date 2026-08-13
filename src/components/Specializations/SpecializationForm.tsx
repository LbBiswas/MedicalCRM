import { useEffect, useState } from 'react';
import { Button, Dialog, Input, Select, Textarea } from '../shared';
import type {
  CreateSpecializationPayload,
  DepartmentDto,
  SpecializationDto,
  SpecializationStatus,
  UpdateSpecializationPayload,
} from '../../types/api';

interface SpecializationFormErrors {
  readonly departmentId?: string;
  readonly name?: string;
  readonly description?: string;
}

interface SpecializationFormProps {
  readonly open: boolean;
  readonly specialization?: SpecializationDto | null;
  readonly departments: readonly DepartmentDto[];
  readonly departmentsLoading?: boolean;
  readonly departmentsError?: string;
  readonly loading?: boolean;
  readonly serverError?: string;
  readonly onRetryDepartments: () => void;
  readonly onSubmit: (payload: CreateSpecializationPayload | UpdateSpecializationPayload) => void;
  readonly onCancel: () => void;
}

const getSpecializationName = (specialization?: SpecializationDto | null): string =>
  specialization?.name ?? specialization?.speciality ?? specialization?.nameSpecialization ?? '';

const getSpecializationStatus = (specialization?: SpecializationDto | null): SpecializationStatus =>
  specialization?.status ?? (specialization?.active === false ? 'INACTIVE' : 'ACTIVE');

const toSpecializationCode = (name: string): string => name.trim().toUpperCase();

const validate = (value: {
  readonly departmentId: string;
  readonly name: string;
  readonly description: string;
}): SpecializationFormErrors => {
  const errors: SpecializationFormErrors = {};
  if (!value.departmentId) {
    errors.departmentId = 'Department is required.';
  }
  if (!value.name.trim()) {
    errors.name = 'Specialization is required.';
  }
  if (value.description.trim().length > 500) {
    errors.description = 'Description must be 500 characters or fewer.';
  }
  return errors;
};

export default function SpecializationForm({
  departments,
  departmentsError,
  departmentsLoading = false,
  loading = false,
  onCancel,
  onRetryDepartments,
  onSubmit,
  open,
  serverError,
  specialization,
}: SpecializationFormProps) {
  const [departmentId, setDepartmentId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<SpecializationStatus>('ACTIVE');
  const [errors, setErrors] = useState<SpecializationFormErrors>({});

  useEffect(() => {
    if (!open) {
      return;
    }
    setDepartmentId(specialization?.departmentId ?? '');
    setName(getSpecializationName(specialization));
    setDescription(specialization?.description ?? '');
    setStatus(getSpecializationStatus(specialization));
    setErrors({});
  }, [open, specialization]);

  const handleSubmit = () => {
    const value = {
      departmentId,
      name: name.trim(),
      description: description.trim(),
      status,
    };
    const nextErrors = validate(value);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    onSubmit({
      departmentId: value.departmentId,
      code: toSpecializationCode(value.name),
      name: value.name,
      description: value.description || undefined,
      status: value.status,
    });
  };

  const departmentOptions = departments.map((department) => ({
    value: department.id,
    label: department.name,
  }));

  return (
    <Dialog
      open={open}
      title={specialization ? 'Edit Doctor Specialization' : 'Create Doctor Specialization'}
      description="Maintain doctor specialization master data used across clinical scheduling and profiles."
      onClose={onCancel}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            loading={loading}
            disabled={departmentsLoading || Boolean(departmentsError)}
          >
            {specialization ? 'Update Specialization' : 'Create Specialization'}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {serverError && (
          <div
            className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {serverError}
          </div>
        )}
        {departmentsError && (
          <div
            className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            <div>{departmentsError}</div>
            <button
              type="button"
              className="mt-1 font-medium underline"
              onClick={onRetryDepartments}
            >
              Retry departments
            </button>
          </div>
        )}
        <Select
          label="Department"
          name="departmentId"
          value={departmentId}
          onChange={(event) => {
            setDepartmentId(event.target.value);
            if (errors.departmentId)
              setErrors((current) => ({ ...current, departmentId: undefined }));
          }}
          placeholder={departmentsLoading ? 'Loading departments...' : 'Select Department'}
          options={departmentOptions}
          disabled={departmentsLoading}
          error={errors.departmentId}
          required
        />
        {!departmentsLoading && !departmentsError && departments.length === 0 && (
          <p className="text-sm text-amber-700">No active departments are available.</p>
        )}
        <Input
          label="Specialization"
          name="name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (errors.name) setErrors((current) => ({ ...current, name: undefined }));
          }}
          error={errors.name}
          placeholder="Cardiology"
          required
        />
        <Textarea
          label="Description"
          name="description"
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            if (errors.description)
              setErrors((current) => ({ ...current, description: undefined }));
          }}
          error={errors.description}
          placeholder="Optional specialization description"
          rows={3}
        />
        <Select
          label="Status"
          name="status"
          value={status}
          onChange={(event) => setStatus(event.target.value as SpecializationStatus)}
          options={[
            { value: 'ACTIVE', label: 'Active' },
            { value: 'INACTIVE', label: 'Inactive' },
          ]}
        />
      </div>
    </Dialog>
  );
}
