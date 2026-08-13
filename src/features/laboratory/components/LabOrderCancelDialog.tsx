import { useEffect, useState } from 'react';
import { Button, Dialog, Textarea } from '../../../components/shared';
import { LABORATORY_LIMITS } from '../constants';
import type { LabOrderResponseDto } from '../types';

interface LabOrderCancelDialogProps {
  readonly errorMessage?: string;
  readonly labOrder: LabOrderResponseDto | null;
  readonly loading?: boolean;
  readonly onCancel: () => void;
  readonly onConfirm: (reason: string) => void;
}

export function LabOrderCancelDialog({
  errorMessage,
  labOrder,
  loading = false,
  onCancel,
  onConfirm,
}: LabOrderCancelDialogProps) {
  const [reason, setReason] = useState('');
  const [validationError, setValidationError] = useState<string | undefined>();

  useEffect(() => {
    if (labOrder) {
      setReason('');
      setValidationError(undefined);
    }
  }, [labOrder]);

  const confirm = () => {
    const trimmed = reason.trim();
    if (!trimmed) {
      setValidationError('Cancellation reason is required.');
      return;
    }
    setValidationError(undefined);
    onConfirm(trimmed);
  };

  return (
    <Dialog
      open={Boolean(labOrder)}
      title="Cancel lab order"
      description={labOrder ? `Confirm cancellation for ${labOrder.orderNumber}.` : undefined}
      onClose={onCancel}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
            Keep Order
          </Button>
          <Button type="button" variant="danger" loading={loading} onClick={confirm}>
            Cancel Order
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        {(errorMessage || validationError) && (
          <div
            className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {validationError ?? errorMessage}
          </div>
        )}
        <Textarea
          label="Cancellation Reason"
          rows={4}
          resize="vertical"
          maxLength={LABORATORY_LIMITS.CANCELLATION_REASON_MAX_LENGTH}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          disabled={loading}
          required
        />
      </div>
    </Dialog>
  );
}
