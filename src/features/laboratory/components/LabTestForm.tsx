import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Card, Checkbox, Input, Select, Textarea } from '../../../components/shared';
import { LAB_TEST_CATEGORY } from '../constants';
import type { CreateLabTestDto, LabTestResponseDto, UpdateLabTestDto } from '../types';
import { createLabTestSchema, updateLabTestSchema } from '../validation';

type LabTestFormMode = 'create' | 'edit';

interface LabTestFormValues {
  readonly testCode: string;
  readonly name: string;
  readonly categoryCode: string;
  readonly description: string;
  readonly price: number | undefined;
  readonly durationMinutes: number | undefined;
  readonly preparation: string;
  readonly departmentId: string;
  readonly active: boolean;
}

interface LabTestFormProps {
  readonly mode: LabTestFormMode;
  readonly initialValue?: LabTestResponseDto;
  readonly loading?: boolean;
  readonly errorMessage?: string;
  readonly onSubmit: (payload: CreateLabTestDto | UpdateLabTestDto) => void;
  readonly onCancel: () => void;
}

const toOptionalString = (value: string) => {
  const trimmed = value.trim();
  return trimmed || undefined;
};

const categoryOptions = Object.values(LAB_TEST_CATEGORY).map((category) => ({
  label: category,
  value: category,
}));

export function LabTestForm({
  errorMessage,
  initialValue,
  loading = false,
  mode,
  onCancel,
  onSubmit,
}: LabTestFormProps) {
  const [formError, setFormError] = useState<string | undefined>(errorMessage);
  const defaultValues = useMemo<LabTestFormValues>(
    () => ({
      testCode: initialValue?.testCode ?? '',
      name: initialValue?.name ?? '',
      categoryCode: initialValue?.categoryCode ?? LAB_TEST_CATEGORY.BLOOD,
      description: initialValue?.description ?? '',
      price: initialValue?.price,
      durationMinutes: initialValue?.durationMinutes ?? undefined,
      preparation: initialValue?.preparation ?? '',
      departmentId: initialValue?.departmentId ?? '',
      active: initialValue?.active ?? true,
    }),
    [initialValue]
  );

  const {
    formState: { errors, isDirty },
    handleSubmit,
    register,
    reset,
  } = useForm<LabTestFormValues>({ defaultValues });

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  useEffect(() => {
    setFormError(errorMessage);
  }, [errorMessage]);

  const submit = (values: LabTestFormValues) => {
    const payload = {
      testCode: values.testCode.trim(),
      name: values.name.trim(),
      categoryCode: values.categoryCode,
      description: toOptionalString(values.description),
      price: values.price,
      durationMinutes: values.durationMinutes,
      preparation: toOptionalString(values.preparation),
      departmentId: toOptionalString(values.departmentId),
      active: values.active,
    };
    const schema = mode === 'create' ? createLabTestSchema : updateLabTestSchema;
    const parsed = schema.safeParse(
      mode === 'create' ? payload : { ...payload, expectedVersion: initialValue?.version }
    );

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Please correct the highlighted fields.');
      return;
    }

    setFormError(undefined);
    onSubmit(parsed.data);
  };

  return (
    <Card shadow>
      <form className="space-y-5" onSubmit={handleSubmit(submit)} noValidate>
        {formError && (
          <div
            className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {formError}
          </div>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Test Code"
            required
            error={errors.testCode?.message}
            {...register('testCode', { required: 'Test code is required' })}
          />
          <Input
            label="Test Name"
            required
            error={errors.name?.message}
            {...register('name', { required: 'Test name is required' })}
          />
          <Select
            label="Category"
            required
            options={categoryOptions}
            error={errors.categoryCode?.message}
            {...register('categoryCode', { required: 'Category is required' })}
          />
          <Input
            label="Price"
            type="number"
            min="0"
            step="0.01"
            required
            error={errors.price?.message}
            {...register('price', {
              required: 'Price is required',
              setValueAs: (value) => (value === '' ? undefined : Number(value)),
            })}
          />
          <Input
            label="Duration Minutes"
            type="number"
            min="1"
            error={errors.durationMinutes?.message}
            {...register('durationMinutes', {
              setValueAs: (value) => (value === '' ? undefined : Number(value)),
            })}
          />
          <Input
            label="Department ID"
            placeholder="Optional department UUID"
            {...register('departmentId')}
          />
        </div>
        <Textarea label="Description" rows={3} resize="vertical" {...register('description')} />
        <Textarea label="Preparation" rows={3} resize="vertical" {...register('preparation')} />
        <Checkbox
          label="Active"
          description="Inactive tests cannot be selected for new orders."
          {...register('active')}
        />
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            loading={loading}
            disabled={mode === 'edit' && !isDirty && !loading}
          >
            {mode === 'create' ? 'Create Lab Test' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
