import { useState } from 'react';
import { Button, Dialog, Input, Select, notifySuccess } from '../../../components/shared';
import { normalizeApiError } from '../../../services/apiError';
import { PAYMENT_METHOD } from '../constants';
import { useCreatePayment } from '../hooks';
import type { PaymentMethod } from '../types';
import { getPaymentMethodLabel } from '../utils';
import { searchInvoices, searchPatientFinancialAccounts } from '../api';

interface PaymentCreateDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onCreated: (paymentId: string) => void;
  readonly initialInvoiceNumber?: string;
  readonly initialPfaNumber?: string;
}

const methodOptions = Object.values(PAYMENT_METHOD).map((method) => ({
  label: getPaymentMethodLabel(method),
  value: method,
}));

export function PaymentCreateDialog({
  initialInvoiceNumber = '',
  initialPfaNumber = '',
  onClose,
  onCreated,
  open,
}: PaymentCreateDialogProps) {
  const mutation = useCreatePayment();
  const [pfaNumber, setPfaNumber] = useState(initialPfaNumber);
  const [invoiceNumber, setInvoiceNumber] = useState(initialInvoiceNumber);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PAYMENT_METHOD.CASH);
  const [amount, setAmount] = useState('');
  const [currencyCode, setCurrencyCode] = useState('INR');
  const [externalReference, setExternalReference] = useState('');
  const [paymentDate, setPaymentDate] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lookupError, setLookupError] = useState<string | undefined>();
  const [resolving, setResolving] = useState(false);

  const submit = async () => {
    const nextErrors: Record<string, string> = {};
    const trimmedPfaNumber = pfaNumber.trim();
    const trimmedInvoiceNumber = invoiceNumber.trim();
    const trimmedCurrencyCode = currencyCode.trim().toUpperCase();
    const trimmedExternalReference = externalReference.trim();
    const parsedAmount = Number(amount);

    if (!trimmedPfaNumber) nextErrors.pfaNumber = 'PFA number is required.';
    if (!amount.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = 'Payment amount must be greater than zero.';
    }
    if (!/^[A-Z]{3}$/.test(trimmedCurrencyCode)) {
      nextErrors.currencyCode = 'Currency code must be a 3-letter ISO code.';
    }

    setErrors(nextErrors);
    setLookupError(undefined);
    if (Object.keys(nextErrors).length > 0) return;

    setResolving(true);
    let resolvedPfaId = '';
    let resolvedInvoiceId: string | undefined;
    try {
      const pfaResult = await searchPatientFinancialAccounts({
        page: 0,
        search: trimmedPfaNumber,
        size: 5,
        sortBy: 'createdAt',
        sortDirection: 'desc',
        status: 'ACTIVE',
      });
      const pfa = pfaResult.content.find(
        (item) => item.pfaNumber.toLowerCase() === trimmedPfaNumber.toLowerCase()
      );
      if (!pfa) {
        setLookupError('No active Patient Financial Account was found for that PFA number.');
        return;
      }
      resolvedPfaId = pfa.id;

      if (trimmedInvoiceNumber) {
        const invoiceResult = await searchInvoices({
          page: 0,
          search: trimmedInvoiceNumber,
          size: 5,
          sortBy: 'createdAt',
          sortDirection: 'desc',
        });
        const invoice = invoiceResult.content.find(
          (item) => item.invoiceNumber.toLowerCase() === trimmedInvoiceNumber.toLowerCase()
        );
        if (!invoice) {
          setLookupError('No invoice was found for that invoice number.');
          return;
        }
        if (invoice.pfaId !== resolvedPfaId) {
          setLookupError('The invoice does not belong to the selected PFA.');
          return;
        }
        resolvedInvoiceId = invoice.id;
      }
    } catch (error) {
      setLookupError(normalizeApiError(error).message);
      return;
    } finally {
      setResolving(false);
    }

    mutation.mutate(
      {
        amount: parsedAmount,
        currencyCode: trimmedCurrencyCode,
        externalReference: trimmedExternalReference || undefined,
        invoiceId: resolvedInvoiceId,
        paymentDate: paymentDate ? new Date(paymentDate).toISOString() : undefined,
        paymentMethod,
        pfaId: resolvedPfaId,
      },
      {
        onSuccess: (payment) => {
          notifySuccess('Payment created');
          onCreated(payment.id);
        },
      }
    );
  };

  const apiError =
    lookupError ?? (mutation.error ? normalizeApiError(mutation.error).message : undefined);
  const busy = resolving || mutation.isPending;

  return (
    <Dialog
      open={open}
      title="Create payment"
      description="Create a payment using business identifiers from the approved payment contract."
      onClose={onClose}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={() => void submit()} loading={busy}>
            Create Payment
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
          label="PFA Number"
          value={pfaNumber}
          onChange={(event) => setPfaNumber(event.target.value)}
          error={errors.pfaNumber}
          helperText="Use the visible PFA number, for example PFA2026000001."
        />
        <Input
          label="Invoice Number"
          value={invoiceNumber}
          onChange={(event) => setInvoiceNumber(event.target.value)}
          helperText="Optional. Use the visible invoice number."
        />
        <Select
          label="Payment Method"
          value={paymentMethod}
          onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod)}
          options={methodOptions}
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
        <Input
          label="Currency Code"
          value={currencyCode}
          onChange={(event) => setCurrencyCode(event.target.value.toUpperCase())}
          error={errors.currencyCode}
          maxLength={3}
        />
        <Input
          label="Reference Number"
          value={externalReference}
          onChange={(event) => setExternalReference(event.target.value)}
          maxLength={120}
          helperText="Optional cashier, bank, card, or UPI reference."
        />
        <Input
          label="Payment Date"
          type="datetime-local"
          value={paymentDate}
          onChange={(event) => setPaymentDate(event.target.value)}
        />
      </div>
    </Dialog>
  );
}
