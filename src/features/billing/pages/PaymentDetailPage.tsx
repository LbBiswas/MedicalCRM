import { ArrowLeft, ReceiptText } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  ErrorState,
  Skeleton,
} from '../../../components/shared';
import { usePermission } from '../../../hooks/usePermission';
import { normalizeApiError } from '../../../services/apiError';
import { ReceiptGenerateDialog } from '../components';
import { BILLING_ROUTES } from '../constants';
import { useInvoice, usePatientFinancialAccount, usePayment } from '../hooks';
import {
  formatPaymentCurrency,
  formatPaymentDate,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  getPaymentStatusVariant,
} from '../utils';

function DetailItem({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-gray-900">{value}</dd>
    </div>
  );
}

export default function PaymentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [receiptOpen, setReceiptOpen] = useState(false);
  const query = usePayment(id);
  const pfaQuery = usePatientFinancialAccount(query.data?.pfaId);
  const invoiceQuery = useInvoice(query.data?.invoiceId ?? undefined);
  const canAllocate = usePermission('billing.payment.allocate');
  const canGenerateReceipt = usePermission('billing.receipt.create');

  if (!id) {
    return <EmptyState title="Payment not found" description="No payment was selected." />;
  }

  if (query.isLoading) {
    return (
      <section className="space-y-6" aria-labelledby="payment-detail-title">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
      </section>
    );
  }

  if (query.isError) {
    const apiError = normalizeApiError(query.error);
    if (apiError.status === 404) {
      return (
        <div className="space-y-4">
          <ErrorState
            title="Payment not found"
            description="The requested payment was not found or is no longer available."
          />
          <Link
            to={BILLING_ROUTES.PAYMENTS}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Payment List
          </Link>
        </div>
      );
    }
    return (
      <ErrorState
        title="Unable to load payment"
        description={apiError.message}
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (!query.data) {
    return (
      <EmptyState title="Payment not found" description="The requested payment was not found." />
    );
  }

  const payment = query.data;
  const pfaNumber = pfaQuery.data?.pfaNumber ?? 'Loading PFA number...';
  const invoiceNumber = payment.invoiceId
    ? (invoiceQuery.data?.invoiceNumber ?? 'Loading invoice number...')
    : 'N/A';
  const showGenerateReceipt = canGenerateReceipt && payment.status === 'COMPLETED';

  return (
    <section className="space-y-6" aria-labelledby="payment-detail-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing / Payments</p>
          <h2 id="payment-detail-title" className="mt-1 text-2xl font-bold text-gray-900">
            {payment.paymentNumber}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {getPaymentMethodLabel(payment.paymentMethod)} payment for{' '}
            {formatPaymentCurrency(payment.amount, payment.currencyCode)}
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {showGenerateReceipt && (
            <Button
              variant="outline"
              onClick={() => setReceiptOpen(true)}
              leftIcon={<ReceiptText className="h-4 w-4" aria-hidden="true" />}
            >
              Generate Receipt
            </Button>
          )}
          <Link
            to={BILLING_ROUTES.PAYMENTS}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
        </div>
      </div>

      <Card padding="none" shadow>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Payment Summary</h3>
          <Badge variant={getPaymentStatusVariant(payment.status)}>
            {getPaymentStatusLabel(payment.status)}
          </Badge>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Payment Number" value={payment.paymentNumber} />
            <DetailItem label="Method" value={getPaymentMethodLabel(payment.paymentMethod)} />
            <DetailItem label="Payment Date" value={formatPaymentDate(payment.paymentDate)} />
            <DetailItem
              label="Amount"
              value={formatPaymentCurrency(payment.amount, payment.currencyCode)}
            />
            <DetailItem
              label="Available Amount"
              value={formatPaymentCurrency(payment.availableAllocationAmount, payment.currencyCode)}
            />
            <DetailItem label="PFA Number" value={pfaNumber} />
            <DetailItem label="Invoice Number" value={invoiceNumber} />
            <DetailItem label="Currency" value={payment.currencyCode} />
            <DetailItem label="Reference Number" value={payment.externalReference ?? 'N/A'} />
            <DetailItem label="Settlement Status" value={payment.settlementStatus ?? 'N/A'} />
          </dl>
        </CardBody>
      </Card>

      <Card padding="none" shadow>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Related Workflows</h3>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-md border border-dashed border-gray-300 bg-gray-50 p-4">
              <h4 className="text-sm font-semibold text-gray-900">Allocation</h4>
              <p className="mt-2 text-sm text-gray-600">
                Review or apply allocations for completed payments in the approved Allocation
                module.
              </p>
              {canAllocate && (
                <Link
                  to={BILLING_ROUTES.ALLOCATIONS}
                  className="mt-3 inline-flex items-center justify-center rounded-md border border-blue-600 bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Open Allocations
                </Link>
              )}
            </div>
            <div className="rounded-md border border-dashed border-gray-300 bg-gray-50 p-4">
              <h4 className="text-sm font-semibold text-gray-900">Receipt</h4>
              <p className="mt-2 text-sm text-gray-600">
                Generate an immutable receipt for completed payments from the action area above.
              </p>
              {canGenerateReceipt && (
                <p className="mt-2 text-xs font-medium text-gray-500">
                  Receipt generation permission is available.
                </p>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      <Card padding="none" shadow>
        <CardHeader className="px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Audit Information</h3>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Created At" value={formatPaymentDate(payment.createdAt)} />
            <DetailItem label="Updated At" value={formatPaymentDate(payment.updatedAt)} />
            <DetailItem label="Version" value={String(payment.version)} />
            <DetailItem
              label="Completed By"
              value={payment.completedBy ? 'Recorded by authorized user' : 'N/A'}
            />
            <DetailItem label="Completed At" value={formatPaymentDate(payment.completedAt)} />
          </dl>
        </CardBody>
      </Card>

      <ReceiptGenerateDialog
        open={receiptOpen}
        payment={payment}
        onClose={() => setReceiptOpen(false)}
        onCreated={(receiptId) => navigate(BILLING_ROUTES.RECEIPT_DETAIL(receiptId))}
      />
    </section>
  );
}
