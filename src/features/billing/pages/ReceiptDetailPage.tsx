import { ArrowLeft, Copy, RotateCcw } from 'lucide-react';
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
import { ReceiptReprintDialog, RefundRequestDialog } from '../components';
import { BILLING_ROUTES } from '../constants';
import {
  BillingDocumentActions,
  BILLING_DOCUMENT_TEMPLATE_IDS,
  buildPaymentReceiptDocumentContext,
} from '../documents';
import { useInvoice, useLatestAllocationForPayment, usePfaNumberMap, useReceipt } from '../hooks';
import {
  formatPaymentCurrency,
  formatPaymentDate,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  getPaymentStatusVariant,
  formatReceiptCurrency,
  formatReceiptDate,
  getReceiptStatusLabel,
  getReceiptStatusVariant,
} from '../utils';

function DetailItem({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-gray-900">{value}</dd>
    </div>
  );
}

export default function ReceiptDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reprintOpen, setReprintOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const canReprint = usePermission('billing.receipt.reprint');
  const canCreateRefund = usePermission('billing.refund.create');
  const query = useReceipt(id);
  const pfaNumberMap = usePfaNumberMap(query.data ? [query.data.pfaId] : []);
  const invoiceQuery = useInvoice(query.data?.invoiceId ?? undefined);
  const allocationQuery = useLatestAllocationForPayment(query.data?.paymentId);

  if (!id) {
    return <EmptyState title="Receipt not found" description="No receipt was selected." />;
  }

  if (query.isLoading) {
    return (
      <section className="space-y-6" aria-labelledby="receipt-detail-title">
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
            title="Receipt not found"
            description="The requested receipt was not found or is no longer available."
          />
          <Link
            to={BILLING_ROUTES.RECEIPTS}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Receipt List
          </Link>
        </div>
      );
    }
    return (
      <ErrorState
        title="Unable to load receipt"
        description={apiError.message}
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (!query.data) {
    return (
      <EmptyState title="Receipt not found" description="The requested receipt was not found." />
    );
  }

  const receipt = query.data;
  const pfaNumber = pfaNumberMap[receipt.pfaId] ?? 'Loading PFA number...';
  const invoiceNumber = receipt.invoiceId
    ? (invoiceQuery.data?.invoiceNumber ?? 'Loading invoice number...')
    : 'N/A';
  const allocation = allocationQuery.data?.content[0];
  const allocationNumber = allocation?.allocationNumber ?? 'N/A';
  const receiptDocumentContext = buildPaymentReceiptDocumentContext(
    receipt,
    pfaNumber,
    invoiceNumber
  );

  return (
    <section className="space-y-6" aria-labelledby="receipt-detail-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing / Receipts</p>
          <h2 id="receipt-detail-title" className="mt-1 text-2xl font-bold text-gray-900">
            {receipt.receiptNumber}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {receipt.isReissue ? 'Reissued copy' : 'Original receipt'} for{' '}
            {formatReceiptCurrency(receipt.receiptAmount)}
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <BillingDocumentActions
            templateId={BILLING_DOCUMENT_TEMPLATE_IDS.PAYMENT_RECEIPT}
            context={receiptDocumentContext}
            permission="billing.receipt.read"
          />
          {canReprint && (
            <Button
              onClick={() => setReprintOpen(true)}
              leftIcon={<Copy className="h-4 w-4" aria-hidden="true" />}
            >
              Reissue Copy
            </Button>
          )}
          {canCreateRefund && (
            <Button
              variant="danger"
              onClick={() => setRefundOpen(true)}
              leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            >
              Process Refund
            </Button>
          )}
          <Link
            to={BILLING_ROUTES.RECEIPTS}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
        </div>
      </div>

      <Card padding="none" shadow>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Receipt Summary</h3>
          <Badge variant={getReceiptStatusVariant(receipt.status)}>
            {getReceiptStatusLabel(receipt.status)}
          </Badge>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Receipt Number" value={receipt.receiptNumber} />
            <DetailItem
              label="Receipt Amount"
              value={formatReceiptCurrency(receipt.receiptAmount)}
            />
            <DetailItem label="Issued At" value={formatReceiptDate(receipt.issuedAt)} />
            <DetailItem
              label="Issued By"
              value={receipt.issuedBy ? 'Recorded by authorized user' : 'N/A'}
            />
            <DetailItem
              label="Copy Type"
              value={receipt.isReissue ? 'Reissued copy' : 'Original'}
            />
            <DetailItem label="Created At" value={formatReceiptDate(receipt.createdAt)} />
            <DetailItem label="PFA Number" value={pfaNumber} />
            <DetailItem label="Invoice Number" value={invoiceNumber} />
            <DetailItem label="Payment Number" value={receipt.payment.paymentNumber} />
            <DetailItem label="Allocation Number" value={allocationNumber} />
          </dl>
        </CardBody>
      </Card>

      <Card padding="none" shadow>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Payment Snapshot</h3>
          <Badge variant={getPaymentStatusVariant(receipt.payment.status)}>
            {getPaymentStatusLabel(receipt.payment.status)}
          </Badge>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Payment Number" value={receipt.payment.paymentNumber} />
            <DetailItem
              label="Method"
              value={getPaymentMethodLabel(receipt.payment.paymentMethod)}
            />
            <DetailItem label="Amount" value={formatPaymentCurrency(receipt.payment.amount)} />
            <DetailItem
              label="Payment Date"
              value={formatPaymentDate(receipt.payment.paymentDate)}
            />
            <DetailItem label="PFA Number" value={pfaNumber} />
            <DetailItem label="Invoice Number" value={invoiceNumber} />
          </dl>
        </CardBody>
      </Card>

      <Card padding="none" shadow>
        <CardHeader className="px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Related Workflows</h3>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Link
              to={BILLING_ROUTES.PAYMENT_DETAIL(receipt.paymentId)}
              className="rounded-md border border-gray-200 bg-white p-4 text-sm font-medium text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              View Payment {receipt.payment.paymentNumber}
            </Link>
            {allocation ? (
              <Link
                to={BILLING_ROUTES.ALLOCATION_DETAIL(allocation.id)}
                className="rounded-md border border-gray-200 bg-white p-4 text-sm font-medium text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                View Allocation {allocation.allocationNumber}
              </Link>
            ) : (
              <div className="rounded-md border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-600">
                No allocation record is linked to this receipt.
              </div>
            )}
            <Link
              to={BILLING_ROUTES.REFUNDS}
              className="rounded-md border border-gray-200 bg-white p-4 text-sm font-medium text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Open Refunds
            </Link>
          </div>
        </CardBody>
      </Card>

      <ReceiptReprintDialog
        open={reprintOpen}
        receipt={receipt}
        onClose={() => setReprintOpen(false)}
        onReprinted={(receiptId) => navigate(BILLING_ROUTES.RECEIPT_DETAIL(receiptId))}
      />
      <RefundRequestDialog
        open={refundOpen}
        initialPaymentNumber={receipt.payment.paymentNumber}
        onClose={() => setRefundOpen(false)}
        onCreated={(refundId) => navigate(BILLING_ROUTES.REFUND_DETAIL(refundId))}
      />
    </section>
  );
}
