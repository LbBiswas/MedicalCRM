import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import PatientSelector from '../../../components/Common/PatientSelector';
import DoctorSelector from '../../../components/Common/DoctorSelector';
import { Button, Card, Input, Select, Textarea } from '../../../components/shared';
import type { DoctorDto, PatientDto } from '../../../types/api';
import { LAB_PRIORITY, LABORATORY_LIMITS } from '../constants';
import type { CreateLabOrderDto, LabPriority, LabTestResponseDto } from '../types';
import { createLabOrderSchema } from '../validation';
import { LabTestSelectionList } from './LabTestSelectionList';

interface LabOrderFormProps {
  readonly hospitalId: string;
  readonly loading?: boolean;
  readonly errorMessage?: string;
  readonly onCancel: () => void;
  readonly onSubmit: (payload: CreateLabOrderDto) => void;
}

interface LabOrderFormValues {
  readonly encounterId: string;
  readonly sourceType: string;
  readonly sourceReference: string;
  readonly priority: LabPriority;
  readonly scheduledAt: string;
  readonly notes: string;
}

const defaultValues: LabOrderFormValues = {
  encounterId: '',
  sourceType: '',
  sourceReference: '',
  priority: LAB_PRIORITY.ROUTINE,
  scheduledAt: '',
  notes: '',
};

const priorityOptions = Object.values(LAB_PRIORITY).map((priority) => ({
  label: priority,
  value: priority,
}));

const optionalString = (value: string) => {
  const trimmed = value.trim();
  return trimmed || undefined;
};

const toIsoDateTime = (value: string) => {
  if (!value) return undefined;
  return new Date(value).toISOString();
};

export function LabOrderForm({
  errorMessage,
  hospitalId,
  loading = false,
  onCancel,
  onSubmit,
}: LabOrderFormProps) {
  const [selectedPatient, setSelectedPatient] = useState<PatientDto | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorDto | null>(null);
  const [selectedTests, setSelectedTests] = useState<readonly LabTestResponseDto[]>([]);
  const [formError, setFormError] = useState<string | undefined>(errorMessage);

  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<LabOrderFormValues>({ defaultValues });

  useEffect(() => {
    setFormError(errorMessage);
  }, [errorMessage]);

  const testError = useMemo(() => {
    if (selectedTests.length === 0) return 'Select at least one lab test';
    if (selectedTests.length > LABORATORY_LIMITS.MAX_TEST_ITEMS)
      return `Select no more than ${LABORATORY_LIMITS.MAX_TEST_ITEMS} tests`;
    return undefined;
  }, [selectedTests]);

  const addSelectedTest = (labTest: LabTestResponseDto) => {
    setSelectedTests((currentTests) => {
      if (
        currentTests.some((currentTest) => currentTest.id === labTest.id) ||
        currentTests.length >= LABORATORY_LIMITS.MAX_TEST_ITEMS
      ) {
        return currentTests;
      }

      return [...currentTests, labTest];
    });
  };

  const removeSelectedTest = (labTestId: string) => {
    setSelectedTests((currentTests) => currentTests.filter((labTest) => labTest.id !== labTestId));
  };

  const submit = (values: LabOrderFormValues) => {
    const payload = {
      patientId: selectedPatient?.id,
      doctorId: selectedDoctor?.id,
      encounterId: optionalString(values.encounterId),
      sourceType: optionalString(values.sourceType),
      sourceReference: optionalString(values.sourceReference),
      priority: values.priority,
      scheduledAt: toIsoDateTime(values.scheduledAt),
      notes: optionalString(values.notes),
      items: selectedTests.map((labTest, index) => ({
        labTestId: labTest.id,
        lineNumber: index + 1,
      })),
    };
    const parsed = createLabOrderSchema.safeParse(payload);

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Please correct the highlighted fields.');
      return;
    }

    setFormError(undefined);
    onSubmit(parsed.data);
  };

  return (
    <Card shadow>
      <form className="space-y-6" onSubmit={handleSubmit(submit)} noValidate>
        {formError && (
          <div
            className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {formError}
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          <PatientSelector
            value={selectedPatient}
            onSelect={setSelectedPatient}
            hospitalId={hospitalId}
            disabled={loading}
            required
          />
          <DoctorSelector
            value={selectedDoctor}
            onSelect={setSelectedDoctor}
            hospitalId={hospitalId}
            disabled={loading}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Encounter"
            placeholder="Optional encounter reference"
            disabled={loading}
            {...register('encounterId')}
          />
          <Input
            label="Source Type"
            maxLength={LABORATORY_LIMITS.SOURCE_TYPE_MAX_LENGTH}
            disabled={loading}
            {...register('sourceType')}
          />
          <Input
            label="Source Reference"
            maxLength={LABORATORY_LIMITS.SOURCE_REFERENCE_MAX_LENGTH}
            disabled={loading}
            {...register('sourceReference')}
          />
          <Select
            label="Priority"
            options={priorityOptions}
            disabled={loading}
            {...register('priority')}
          />
          <Input
            label="Scheduled At"
            type="datetime-local"
            disabled={loading}
            {...register('scheduledAt')}
          />
        </div>

        <Textarea
          label="Notes"
          rows={4}
          resize="vertical"
          maxLength={LABORATORY_LIMITS.NOTES_MAX_LENGTH}
          disabled={loading}
          error={errors.notes?.message}
          {...register('notes')}
        />

        <LabTestSelectionList
          selectedTests={selectedTests}
          onAddTest={addSelectedTest}
          onRemoveTest={removeSelectedTest}
          disabled={loading}
          error={testError}
        />

        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Create Lab Order
          </Button>
        </div>
      </form>
    </Card>
  );
}
