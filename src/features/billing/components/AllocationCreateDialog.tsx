import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button, Dialog, Input, notifySuccess } from '../../../components/shared';
import { normalizeApiError } from '../../../services/apiError';
import { searchInvoices, searchPayments } from '../api';
import { useCreateAllocation, usePfaNumberMap } from '../hooks';
import type { InvoiceResponseDto, PaymentResponseDto } from '../types';
import { formatPaymentCurrency } from '../utils';

interface AllocationCreateDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onCreated: (paymentId: string) => void;
  readonly initialPaymentNumber?: string;
}

interface AllocationFormValues {
  readonly paymentNumber: string;
  readonly invoiceNumber: string;
  readonly amount: string;
  readonly reason: string;
}

const allocationFormSchema = z.object({
  paymentNumber: z.string().trim().min(1, 'Payment number is required.').max(60),
  invoiceNumber: z.string().trim().min(1, 'Invoice number is required.').max(60),
  amount: z.string().trim().min(1, 'Allocation amount is required.'),
  reason: z.string().trim().max(500, 'Reason cannot exceed 500 characters.').optional(),
});

export function AllocationCreateDialog({
  initialPaymentNumber = '',
  onClose,
  onCreated,
  open,
}: AllocationCreateDialogProps) {
  const mutation = useCreateAllocation();
  const [lookupError, setLookupError] = useState<string | undefined>();
  const [resolvedPayment, setResolvedPayment] = useState<PaymentResponseDto | undefined>();
  const [resolvedInvoice, setResolvedInvoice] = useState<InvoiceResponseDto | undefined>();
  const [resolving, setResolving] = useState(false);
  const pfaNumberMap = usePfaNumberMap(resolvedPayment ? [resolvedPayment.pfaId] : []);
  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<AllocationFormValues>({
    defaultValues: {
      amount: '',
      invoiceNumber: '',
      paymentNumber: initialPaymentNumber,
      reason: '',
    },
  });

  const submit = handleSubmit(async (values) => {
    setLookupError(undefined);
    setResolvedPayment(undefined);
    setResolvedInvoice(undefined);

    const parsed = allocationFormSchema.safeParse(values);
    if (!parsed.success) {
      setLookupError(parsed.error.issues[0]?.message ?? 'Invalid allocation request.');
      return;
    }

    const amount = Number(parsed.data.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setLookupError('Allocation amount must be greater than zero.');
      return;
    }
    if (!Number.isInteger(amount * 100)) {
      setLookupError('Allocation amount cannot exceed two decimal places.');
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
      if (payment.status !== 'COMPLETED') {
        setLookupError('Only completed payments can be allocated.');
        return;
      }
      if (amount > payment.availableAllocationAmount) {
        setLookupError('Allocation amount cannot exceed the available payment amount.');
        return;
      }

      const invoiceResult = await searchInvoices({
        page: 0,
        search: parsed.data.invoiceNumber,
        size: 5,
        sortBy: 'createdAt',
        sortDirection: 'desc',
      });
      const invoice = invoiceResult.content.find(
        (item) =>
          item.invoiceNumber.toLowerCase() === parsed.data.invoiceNumber.trim().toLowerCase()
      );
      if (!invoice) {
        setLookupError('No invoice was found for that invoice number.');
        return;
      }
      if (invoice.pfaId !== payment.pfaId) {
        setLookupError('The invoice does not belong to the payment PFA.');
        return;
      }
      if (amount > invoice.outstandingAmount) {
        setLookupError('Allocation amount cannot exceed the invoice outstanding amount.');
        return;
      }

      setResolvedPayment(payment);
      setResolvedInvoice(invoice);
      mutation.mutate(
        {
          amount,
          expectedInvoiceVersion: invoice.version,
          expectedPaymentVersion: payment.version,
          invoiceId: invoice.id,
          paymentId: payment.id,
          reason: parsed.data.reason?.trim() || undefined,
        },
        {
          onSuccess: (updatedPayment) => {
            notifySuccess('Payment allocation created');
            onCreated(updatedPayment.id);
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
      title="Allocate payment"
      description="Apply an available completed payment amount to an invoice using business identifiers."
      onClose={onClose}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={() => void submit()} loading={busy}>
            Apply Allocation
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
              Available{' '}
              {formatPaymentCurrency(
                resolvedPayment.availableAllocationAmount,
                resolvedPayment.currencyCode
              )}
              {pfaNumberMap[resolvedPayment.pfaId]
                ? ` on ${pfaNumberMap[resolvedPayment.pfaId]}`
                : ''}
            </p>
          </div>
        )}
        {resolvedInvoice && (
          <div className="rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700">
            Invoice {resolvedInvoice.invoiceNumber} outstanding{' '}
            {formatPaymentCurrency(resolvedInvoice.outstandingAmount)}
          </div>
        )}
        <Input
          label="Payment Number"
          {...register('paymentNumber')}
          error={errors.paymentNumber?.message}
          placeholder="PAY2026000001"
        />
        <Input
          label="Invoice Number"
          {...register('invoiceNumber')}
          error={errors.invoiceNumber?.message}
          placeholder="INV2026000001"
        />
        <Input
          label="Allocation Amount"
          type="number"
          min="0.01"
          step="0.01"
          {...register('amount')}
          error={errors.amount?.message}
        />
        <Input
          label="Reason"
          {...register('reason')}
          error={errors.reason?.message}
          maxLength={500}
          helperText="Optional allocation note."
        />
      </div>
    </Dialog>
  );
}
