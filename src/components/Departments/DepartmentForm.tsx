import { useEffect, useState } from 'react';
import { Button, Dialog, Input, Select, Textarea } from '../shared';
import type {
  CreateDepartmentPayload,
  DepartmentDto,
  DepartmentStatus,
  UpdateDepartmentPayload,
} from '../../types/api';

interface DepartmentFormErrors {
  readonly code?: string;
  readonly name?: string;
  readonly description?: string;
}

interface DepartmentFormProps {
  readonly open: boolean;
  readonly department?: DepartmentDto | null;
  readonly loading?: boolean;
  readonly serverError?: string;
  readonly onSubmit: (payload: CreateDepartmentPayload | UpdateDepartmentPayload) => void;
  readonly onCancel: () => void;
}

const getDepartmentStatus = (department?: DepartmentDto | null): DepartmentStatus =>
  department?.status ?? (department?.active === false ? 'INACTIVE' : 'ACTIVE');

const getDepartmentCode = (department?: DepartmentDto | null): string =>
  department?.code ?? department?.deptCode ?? '';

const validate = (value: {
  readonly code: string;
  readonly name: string;
  readonly description: string;
}): DepartmentFormErrors => {
  const errors: DepartmentFormErrors = {};
  if (!value.code.trim()) {
    errors.code = 'Department code is required.';
  }
  if (!value.name.trim()) {
    errors.name = 'Department name is required.';
  }
  if (value.description.trim().length > 500) {
    errors.description = 'Description must be 500 characters or fewer.';
  }
  return errors;
};

export default function DepartmentForm({
  department,
  loading = false,
  onCancel,
  onSubmit,
  open,
  serverError,
}: DepartmentFormProps) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<DepartmentStatus>('ACTIVE');
  const [errors, setErrors] = useState<DepartmentFormErrors>({});

  useEffect(() => {
    if (!open) {
      return;
    }
    setCode(getDepartmentCode(department));
    setName(department?.name ?? '');
    setDescription(department?.description ?? '');
    setStatus(getDepartmentStatus(department));
    setErrors({});
  }, [department, open]);

  const handleCodeChange = (value: string) => {
    setCode(value.toUpperCase());
    if (errors.code) {
      setErrors((current) => ({ ...current, code: undefined }));
    }
  };

  const handleSubmit = () => {
    const nextValue = {
      code: code.trim().toUpperCase(),
      name: name.trim(),
      description: description.trim(),
      status,
    };
    const nextErrors = validate(nextValue);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    onSubmit({
      code: nextValue.code,
      name: nextValue.name,
      description: nextValue.description || undefined,
      status: nextValue.status,
    });
  };

  return (
    <Dialog
      open={open}
      title={department ? 'Edit Department' : 'Create Department'}
      description="Maintain department master data used across HMS workflows."
      onClose={onCancel}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            {department ? 'Update Department' : 'Create Department'}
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            label="Department Code"
            name="code"
            value={code}
            onChange={(event) => handleCodeChange(event.target.value)}
            error={errors.code}
            placeholder="CARD"
            autoFocus
            required
          />
          <Input
            label="Department Name"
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
        </div>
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
          placeholder="Optional department description"
          rows={3}
        />
        <Select
          label="Status"
          name="status"
          value={status}
          onChange={(event) => setStatus(event.target.value as DepartmentStatus)}
          options={[
            { value: 'ACTIVE', label: 'Active' },
            { value: 'INACTIVE', label: 'Inactive' },
          ]}
        />
      </div>
    </Dialog>
  );
}
