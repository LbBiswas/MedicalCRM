import { useEffect, useState } from 'react';
import { Button, Dialog, Input, Textarea, notifySuccess } from '../../../components/shared';
import { normalizeApiError } from '../../../services/apiError';
import { searchInvoices } from '../api';
import { useAllocatePayment, useInvoice } from '../hooks';
import type { PaymentResponseDto } from '../types';
import { formatPaymentCurrency } from '../utils';

interface PaymentAllocateDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onAllocated: () => void;
  readonly payment: PaymentResponseDto;
}

export function PaymentAllocateDialog({
  onAllocated,
  onClose,
  open,
  payment,
}: PaymentAllocateDialogProps) {
  const mutation = useAllocatePayment(payment.id);
  const invoiceQuery = useInvoice(payment.invoiceId ?? undefined);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resolvingInvoice, setResolvingInvoice] = useState(false);

  useEffect(() => {
    if (invoiceQuery.data?.invoiceNumber) {
      setInvoiceNumber(invoiceQuery.data.invoiceNumber);
    }
  }, [invoiceQuery.data?.invoiceNumber]);

  const submit = async () => {
    const parsedAmount = Number(amount);
    const nextErrors: Record<string, string> = {};

    if (!invoiceNumber.trim()) nextErrors.invoiceNumber = 'Invoice number is required.';
    if (!amount.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = 'Allocation amount must be greater than zero.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setResolvingInvoice(true);
    let resolvedInvoice = invoiceQuery.data;
    try {
      if (
        !resolvedInvoice ||
        resolvedInvoice.invoiceNumber.toLowerCase() !== invoiceNumber.trim().toLowerCase()
      ) {
        const result = await searchInvoices({
          page: 0,
          search: invoiceNumber.trim(),
          size: 5,
          sortBy: 'createdAt',
          sortDirection: 'desc',
        });
        resolvedInvoice = result.content.find(
          (invoice) => invoice.invoiceNumber.toLowerCase() === invoiceNumber.trim().toLowerCase()
        );
      }
      if (!resolvedInvoice) {
        setErrors({ invoiceNumber: 'No invoice was found for that invoice number.' });
        return;
      }
      if (resolvedInvoice.pfaId !== payment.pfaId) {
        setErrors({ invoiceNumber: 'Selected invoice does not belong to this payment account.' });
        return;
      }
    } catch (error) {
      setErrors({ invoiceNumber: normalizeApiError(error).message });
      return;
    } finally {
      setResolvingInvoice(false);
    }

    mutation.mutate(
      {
        amount: parsedAmount,
        expectedInvoiceVersion: resolvedInvoice.version,
        expectedPaymentVersion: payment.version,
        invoiceId: resolvedInvoice.id,
        reason: reason.trim() || undefined,
      },
      {
        onSuccess: () => {
          notifySuccess('Payment allocated');
          onAllocated();
        },
      }
    );
  };

  const apiError = mutation.error ? normalizeApiError(mutation.error).message : undefined;

  return (
    <Dialog
      open={open}
      title="Allocate payment"
      description={`Available amount: ${formatPaymentCurrency(payment.availableAllocationAmount)}. The current payment version will be submitted automatically.`}
      onClose={onClose}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={mutation.isPending || resolvingInvoice}
          >
            Cancel
          </Button>
          <Button onClick={() => void submit()} loading={mutation.isPending || resolvingInvoice}>
            Allocate Payment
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
        <Input
          label="Invoice Number"
          value={invoiceNumber}
          onChange={(event) => setInvoiceNumber(event.target.value)}
          error={errors.invoiceNumber}
          placeholder="INV2026000001"
        />
        <Input
          label="Amount"
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          error={errors.amount}
        />
        <Textarea
          label="Reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          maxLength={500}
          rows={3}
        />
      </div>
    </Dialog>
  );
}
