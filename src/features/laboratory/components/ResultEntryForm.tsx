import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Card, Checkbox, Textarea, Input } from '../../../components/shared';
import { LABORATORY_LIMITS } from '../constants';
import type { EnterLabResultDto } from '../types';
import { enterLabResultSchema } from '../validation';
import { ResultEntryActions } from './ResultEntryActions';
import { ResultEntryValidationSummary } from './ResultEntryValidationSummary';

interface ResultEntryFormProps {
  readonly errorMessage?: string;
  readonly loading?: boolean;
  readonly onCancel: () => void;
  readonly onSubmit: (payload: EnterLabResultDto) => void;
}

interface ResultEntryFormValues {
  readonly resultText: string;
  readonly resultJson: string;
  readonly abnormalFlag: boolean;
  readonly referenceRange: string;
  readonly unit: string;
  readonly interpretation: string;
}

const defaultValues: ResultEntryFormValues = {
  resultText: '',
  resultJson: '',
  abnormalFlag: false,
  referenceRange: '',
  unit: '',
  interpretation: '',
};

const optionalString = (value: string) => {
  const trimmed = value.trim();
  return trimmed || undefined;
};

const parseJson = (value: string): Record<string, unknown> | undefined => {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parsed: unknown = JSON.parse(trimmed);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Structured result must be a JSON object.');
  }
  return parsed as Record<string, unknown>;
};

export function ResultEntryForm({
  errorMessage,
  loading = false,
  onCancel,
  onSubmit,
}: ResultEntryFormProps) {
  const [validationErrors, setValidationErrors] = useState<readonly string[]>([]);
  const validationRef = useRef<HTMLDivElement>(null);
  const {
    formState: { isDirty },
    handleSubmit,
    register,
  } = useForm<ResultEntryFormValues>({ defaultValues });

  useEffect(() => {
    if (!isDirty) return undefined;

    const warnUnsavedChanges = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    window.addEventListener('beforeunload', warnUnsavedChanges);
    return () => window.removeEventListener('beforeunload', warnUnsavedChanges);
  }, [isDirty]);

  useEffect(() => {
    if (validationErrors.length > 0) {
      validationRef.current?.focus();
    }
  }, [validationErrors]);

  const submit = (values: ResultEntryFormValues) => {
    const errors: string[] = [];
    let resultJson: Record<string, unknown> | undefined;

    try {
      resultJson = parseJson(values.resultJson);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : 'Structured result JSON is invalid.');
    }

    const resultText = optionalString(values.resultText);
    if (!resultText && !resultJson) {
      errors.push('Enter result text or a valid structured result JSON object.');
    }

    const payload = {
      resultText,
      resultJson,
      abnormalFlag: values.abnormalFlag,
      referenceRange: optionalString(values.referenceRange),
      unit: optionalString(values.unit),
      interpretation: optionalString(values.interpretation),
    };
    const parsed = enterLabResultSchema.safeParse(payload);

    if (!parsed.success) {
      errors.push(...parsed.error.issues.map((issue) => issue.message));
    }

    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }

    setValidationErrors([]);
    onSubmit(parsed.data);
  };

  return (
    <Card shadow>
      <form className="space-y-5" onSubmit={handleSubmit(submit)} noValidate>
        <div ref={validationRef} tabIndex={-1}>
          <ResultEntryValidationSummary
            errors={[...validationErrors, ...(errorMessage ? [errorMessage] : [])]}
          />
        </div>

        <Textarea
          label="Result Text"
          rows={5}
          resize="vertical"
          maxLength={LABORATORY_LIMITS.RESULT_TEXT_MAX_LENGTH}
          disabled={loading}
          {...register('resultText')}
        />
        <Textarea
          label="Structured Result JSON"
          rows={5}
          resize="vertical"
          helperText="Optional JSON object only."
          disabled={loading}
          {...register('resultJson')}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Unit"
            maxLength={LABORATORY_LIMITS.UNIT_MAX_LENGTH}
            disabled={loading}
            {...register('unit')}
          />
          <Input
            label="Reference Range"
            maxLength={LABORATORY_LIMITS.REFERENCE_RANGE_MAX_LENGTH}
            disabled={loading}
            {...register('referenceRange')}
          />
        </div>
        <Textarea
          label="Interpretation"
          rows={4}
          resize="vertical"
          maxLength={LABORATORY_LIMITS.INTERPRETATION_MAX_LENGTH}
          disabled={loading}
          {...register('interpretation')}
        />
        <Checkbox
          label="Abnormal Flag"
          description="Mark when the entered result is abnormal."
          disabled={loading}
          {...register('abnormalFlag')}
        />

        <ResultEntryActions loading={loading} onCancel={onCancel} />
      </form>
    </Card>
  );
}
