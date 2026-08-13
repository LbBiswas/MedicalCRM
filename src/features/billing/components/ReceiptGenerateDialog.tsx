import { Button, Dialog, notifySuccess } from '../../../components/shared';
import { normalizeApiError } from '../../../services/apiError';
import { useCreateReceipt } from '../hooks';
import type { PaymentResponseDto } from '../types';
import { formatPaymentCurrency } from '../utils';

interface ReceiptGenerateDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onCreated: (receiptId: string) => void;
  readonly payment: PaymentResponseDto;
}

export function ReceiptGenerateDialog({
  onClose,
  onCreated,
  open,
  payment,
}: ReceiptGenerateDialogProps) {
  const mutation = useCreateReceipt();
  const apiError = mutation.error ? normalizeApiError(mutation.error).message : undefined;

  const submit = () => {
    mutation.mutate(
      { paymentId: payment.id },
      {
        onSuccess: (receipt) => {
          notifySuccess('Receipt generated');
          onCreated(receipt.id);
        },
      }
    );
  };

  return (
    <Dialog
      open={open}
      title="Generate receipt?"
      description="A receipt is immutable once issued. The backend remains the source of truth for eligibility."
      onClose={onClose}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button onClick={submit} loading={mutation.isPending}>
            Generate Receipt
          </Button>
        </div>
      }
    >
      <div className="space-y-3 text-sm text-gray-700">
        {apiError && (
          <div
            className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            role="alert"
          >
            {apiError}
          </div>
        )}
        <p>
          Payment <span className="font-semibold">{payment.paymentNumber}</span> for{' '}
          <span className="font-semibold">
            {formatPaymentCurrency(payment.amount, payment.currencyCode)}
          </span>{' '}
          will be used to generate a receipt.
        </p>
      </div>
    </Dialog>
  );
}
