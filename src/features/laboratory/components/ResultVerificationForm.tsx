import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Card, Textarea } from '../../../components/shared';
import { LABORATORY_LIMITS } from '../constants';
import type { LabResultResponseDto, VerifyLabResultDto } from '../types';
import { verifyLabResultSchema } from '../validation';
import { ResultEntryValidationSummary } from './ResultEntryValidationSummary';
import { ResultVerificationActions } from './ResultVerificationActions';

interface ResultVerificationFormProps {
  readonly errorMessage?: string;
  readonly loading?: boolean;
  readonly result: LabResultResponseDto;
  readonly onCancel: () => void;
  readonly onSubmit: (payload: VerifyLabResultDto) => void;
}

interface ResultVerificationFormValues {
  readonly verificationNotes: string;
}

const optionalString = (value: string) => {
  const trimmed = value.trim();
  return trimmed || undefined;
};

export function ResultVerificationForm({
  errorMessage,
  loading = false,
  onCancel,
  onSubmit,
  result,
}: ResultVerificationFormProps) {
  const [validationErrors, setValidationErrors] = useState<readonly string[]>([]);
  const validationRef = useRef<HTMLDivElement>(null);
  const {
    formState: { isDirty },
    handleSubmit,
    register,
  } = useForm<ResultVerificationFormValues>({ defaultValues: { verificationNotes: '' } });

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

  const submit = (values: ResultVerificationFormValues) => {
    const payload = {
      verificationNotes: optionalString(values.verificationNotes),
      expectedVersion: result.version,
    };
    const parsed = verifyLabResultSchema.safeParse(payload);

    if (!parsed.success) {
      setValidationErrors(parsed.error.issues.map((issue) => issue.message));
      return;
    }

    setValidationErrors([]);
    onSubmit(parsed.data);
  };

  const alreadyVerified = Boolean(result.verifiedAt);

  return (
    <Card shadow>
      <form className="space-y-5" onSubmit={handleSubmit(submit)} noValidate>
        <div ref={validationRef} tabIndex={-1}>
          <ResultEntryValidationSummary
            errors={[...validationErrors, ...(errorMessage ? [errorMessage] : [])]}
          />
        </div>

        <Textarea
          label="Verification Notes"
          rows={4}
          resize="vertical"
          maxLength={LABORATORY_LIMITS.VERIFICATION_NOTES_MAX_LENGTH}
          helperText="Optional notes stored with the verification decision."
          disabled={loading || alreadyVerified}
          {...register('verificationNotes')}
        />

        {alreadyVerified && (
          <div
            className="rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700"
            role="status"
          >
            This result has already been verified and cannot be verified again.
          </div>
        )}

        <ResultVerificationActions
          loading={loading}
          disabled={alreadyVerified}
          onCancel={onCancel}
        />
      </form>
    </Card>
  );
}
