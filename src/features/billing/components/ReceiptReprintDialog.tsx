import { useState } from 'react';
import { Button, Dialog, Textarea, notifySuccess } from '../../../components/shared';
import { normalizeApiError } from '../../../services/apiError';
import { useReprintReceipt } from '../hooks';
import type { ReceiptResponseDto } from '../types';

interface ReceiptReprintDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onReprinted: (receiptId: string) => void;
  readonly receipt: ReceiptResponseDto;
}

export function ReceiptReprintDialog({
  onClose,
  onReprinted,
  open,
  receipt,
}: ReceiptReprintDialogProps) {
  const mutation = useReprintReceipt(receipt.id);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const apiError = mutation.error ? normalizeApiError(mutation.error).message : undefined;

  const submit = () => {
    const trimmedReason = reason.trim();
    if (reason && !trimmedReason) {
      setReasonError('Reason cannot be blank when provided.');
      return;
    }
    setReasonError('');
    mutation.mutate(
      { reason: trimmedReason || undefined },
      {
        onSuccess: (nextReceipt) => {
          notifySuccess('Receipt copy reissued');
          onReprinted(nextReceipt.id);
        },
      }
    );
  };

  return (
    <Dialog
      open={open}
      title="Reissue receipt copy?"
      description="This creates a new marked copy and does not change the original receipt. The reason is request input only and is not stored for history."
      onClose={onClose}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button onClick={submit} loading={mutation.isPending}>
            Reissue Copy
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {apiError && (
          <div
            className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            role="alert"
          >
            {apiError}
          </div>
        )}
        <p className="text-sm text-gray-700">
          Receipt <span className="font-semibold">{receipt.receiptNumber}</span> will remain
          unchanged.
        </p>
        <Textarea
          label="Reason"
          value={reason}
          onChange={(event) => {
            setReason(event.target.value);
            if (reasonError) setReasonError('');
          }}
          error={reasonError}
          maxLength={500}
          rows={3}
        />
      </div>
    </Dialog>
  );
}
