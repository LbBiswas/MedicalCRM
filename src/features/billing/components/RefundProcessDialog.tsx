import { Button, Dialog, Textarea, notifySuccess } from '../../../components/shared';
import { normalizeApiError } from '../../../services/apiError';
import { useProcessRefund } from '../hooks';
import type { RefundResponseDto } from '../types';
import { formatRefundCurrency } from '../utils';

interface RefundProcessDialogProps {
  readonly onClose: () => void;
  readonly onProcessed: (refundId: string) => void;
  readonly open: boolean;
  readonly refund: RefundResponseDto;
}

export function RefundProcessDialog({
  onClose,
  onProcessed,
  open,
  refund,
}: RefundProcessDialogProps) {
  const mutation = useProcessRefund(refund.id);
  const apiError = mutation.error ? normalizeApiError(mutation.error).message : undefined;

  const submit = () => {
    mutation.mutate(
      { expectedVersion: refund.version },
      {
        onSuccess: (updatedRefund) => {
          notifySuccess('Refund processed');
          onProcessed(updatedRefund.id);
        },
      }
    );
  };

  return (
    <Dialog
      open={open}
      title="Process refund?"
      description={`Process ${refund.refundNumber} for ${formatRefundCurrency(refund.amount)}. Backend rules will validate the current refund version.`}
      onClose={onClose}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button variant="danger" onClick={submit} loading={mutation.isPending}>
            Process Refund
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
        <Textarea
          label="Refund Reason"
          value={refund.reason}
          readOnly
          rows={4}
          helperText="Refund reason is captured when the refund request is created."
        />
      </div>
    </Dialog>
  );
}
