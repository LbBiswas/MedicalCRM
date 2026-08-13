import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button, Dialog, Input, Textarea, notifySuccess } from '../../../components/shared';
import { normalizeApiError } from '../../../services/apiError';
import { searchPayments } from '../api';
import { useCreateRefund, usePfaNumberMap } from '../hooks';
import type { PaymentResponseDto } from '../types';
import { formatPaymentCurrency } from '../utils';

interface RefundRequestDialogProps {
  readonly initialPaymentNumber?: string;
  readonly onClose: () => void;
  readonly onCreated: (refundId: string) => void;
  readonly open: boolean;
}

interface RefundRequestFormValues {
  readonly paymentNumber: string;
  readonly amount: string;
  readonly reason: string;
}

const refundRequestSchema = z.object({
  paymentNumber: z.string().trim().min(1, 'Payment number is required.').max(60),
  amount: z.string().trim().min(1, 'Refund amount is required.'),
  reason: z
    .string()
    .trim()
    .min(1, 'Refund reason is required.')
    .max(500, 'Reason cannot exceed 500 characters.'),
});

export function RefundRequestDialog({
  initialPaymentNumber = '',
  onClose,
  onCreated,
  open,
}: RefundRequestDialogProps) {
  const mutation = useCreateRefund();
  const [lookupError, setLookupError] = useState<string | undefined>();
  const [resolvedPayment, setResolvedPayment] = useState<PaymentResponseDto | undefined>();
  const [resolving, setResolving] = useState(false);
  const pfaNumberMap = usePfaNumberMap(resolvedPayment ? [resolvedPayment.pfaId] : []);
  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<RefundRequestFormValues>({
    defaultValues: {
      amount: '',
      paymentNumber: initialPaymentNumber,
      reason: '',
    },
  });

  const submit = handleSubmit(async (values) => {
    setLookupError(undefined);
    setResolvedPayment(undefined);

    const parsed = refundRequestSchema.safeParse(values);
    if (!parsed.success) {
      setLookupError(parsed.error.issues[0]?.message ?? 'Invalid refund request.');
      return;
    }

    const amount = Number(parsed.data.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setLookupError('Refund amount must be greater than zero.');
      return;
    }
    if (!Number.isInteger(amount * 100)) {
      setLookupError('Refund amount cannot exceed two decimal places.');
      return;
    }

    setResolving(true);
    try {
      const paymentResult = await searchPayments({
        page: 0,
        search: parsed.data.paymentNumber,
        size: 5,
        sortBy: 'createdAt',
        sortDirection: 'desc',
      });
      const payment = paymentResult.content.find(
        (item) =>
          item.paymentNumber.toLowerCase() === parsed.data.paymentNumber.trim().toLowerCase()
      );
      if (!payment) {
        setLookupError('No payment was found for that payment number.');
        return;
      }
      setResolvedPayment(payment);

      mutation.mutate(
        {
          amount,
          expectedPaymentVersion: payment.version,
          paymentId: payment.id,
          reason: parsed.data.reason.trim(),
        },
        {
          onSuccess: (refund) => {
            notifySuccess('Refund request created');
            onCreated(refund.id);
          },
        }
      );
    } catch (error) {
      setLookupError(normalizeApiError(error).message);
    } finally {
      setResolving(false);
    }
  });

  const apiError =
    lookupError ?? (mutation.error ? normalizeApiError(mutation.error).message : undefined);
  const busy = resolving || mutation.isPending;

  return (
    <Dialog
      open={open}
      title="Process refund"
      description="Create a governed refund request from a payment number. Backend rules determine eligibility and refundable amount."
      onClose={onClose}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={() => void submit()} loading={busy}>
            Create Refund Request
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
        {resolvedPayment && (
          <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
            <p className="font-semibold">{resolvedPayment.paymentNumber}</p>
            <p>
              Paid {formatPaymentCurrency(resolvedPayment.amount, resolvedPayment.currencyCode)}
              {pfaNumberMap[resolvedPayment.pfaId]
                ? ` on ${pfaNumberMap[resolvedPayment.pfaId]}`
                : ''}
            </p>
          </div>
        )}
        <Input
          label="Payment Number"
          {...register('paymentNumber')}
          error={errors.paymentNumber?.message}
          placeholder="PAY2026000001"
        />
        <Input
          label="Refund Amount"
          type="number"
          min="0.01"
          step="0.01"
          {...register('amount')}
          error={errors.amount?.message}
        />
        <Textarea
          label="Refund Reason"
          rows={4}
          maxLength={500}
          {...register('reason')}
          error={errors.reason?.message}
        />
      </div>
    </Dialog>
  );
}
