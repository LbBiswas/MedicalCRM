import { ArrowLeft, RotateCcw } from 'lucide-react';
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
import { RefundProcessDialog } from '../components';
import { BILLING_ROUTES } from '../constants';
import {
  BillingDocumentActions,
  BILLING_DOCUMENT_TEMPLATE_IDS,
  buildRefundReceiptDocumentContext,
} from '../documents';
import { useInvoice, useLatestAllocationForPayment, usePfaNumberMap, useRefund } from '../hooks';
import {
  formatPaymentCurrency,
  formatPaymentDate,
  formatRefundCurrency,
  formatRefundDate,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  getPaymentStatusVariant,
  getRefundStatusLabel,
  getRefundStatusVariant,
} from '../utils';

function DetailItem({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-gray-900">{value}</dd>
    </div>
  );
}

export default function RefundDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [processOpen, setProcessOpen] = useState(false);
  const canProcess = usePermission('billing.refund.create');
  const query = useRefund(id);
  const pfaNumberMap = usePfaNumberMap(query.data ? [query.data.pfaId] : []);
  const invoiceQuery = useInvoice(query.data?.invoiceId ?? undefined);
  const allocationQuery = useLatestAllocationForPayment(query.data?.paymentId);

  if (!id) {
    return <EmptyState title="Refund not found" description="No refund was selected." />;
  }

  if (query.isLoading) {
    return (
      <section className="space-y-6" aria-labelledby="refund-detail-title">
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
            title="Refund not found"
            description="The requested refund was not found or is no longer available."
          />
          <Link
            to={BILLING_ROUTES.REFUNDS}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Refund List
          </Link>
        </div>
      );
    }
    return (
      <ErrorState
        title="Unable to load refund"
        description={apiError.message}
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (!query.data) {
    return (
      <EmptyState title="Refund not found" description="The requested refund was not found." />
    );
  }

  const refund = query.data;
  const pfaNumber = pfaNumberMap[refund.pfaId] ?? 'Loading PFA number...';
  const invoiceNumber = refund.invoiceId
    ? (invoiceQuery.data?.invoiceNumber ?? 'Loading invoice number...')
    : 'N/A';
  const allocation = allocationQuery.data?.content[0];
  const canProcessRefund = canProcess && refund.status === 'APPROVED';
  const refundDocumentContext = buildRefundReceiptDocumentContext(refund, pfaNumber, invoiceNumber);

  return (
    <section className="space-y-6" aria-labelledby="refund-detail-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing / Refunds</p>
          <h2 id="refund-detail-title" className="mt-1 text-2xl font-bold text-gray-900">
            {refund.refundNumber}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Refund request for {formatRefundCurrency(refund.amount)} from payment{' '}
            {refund.payment.paymentNumber}
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <BillingDocumentActions
            templateId={BILLING_DOCUMENT_TEMPLATE_IDS.REFUND_RECEIPT}
            context={refundDocumentContext}
            permission="billing.refund.read"
          />
          {canProcessRefund && (
            <Button
              variant="danger"
              onClick={() => setProcessOpen(true)}
              leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            >
              Process Refund
            </Button>
          )}
          <Link
            to={BILLING_ROUTES.REFUNDS}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
        </div>
      </div>

      <Card padding="none" shadow>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Refund Summary</h3>
          <Badge variant={getRefundStatusVariant(refund.status)}>
            {getRefundStatusLabel(refund.status)}
          </Badge>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Refund Number" value={refund.refundNumber} />
            <DetailItem label="Refund Amount" value={formatRefundCurrency(refund.amount)} />
            <DetailItem label="Refund Date" value={formatRefundDate(refund.createdAt)} />
            <DetailItem label="Completed At" value={formatRefundDate(refund.completedAt)} />
            <DetailItem
              label="Refund Method"
              value={getPaymentMethodLabel(refund.payment.paymentMethod)}
            />
            <DetailItem label="Reference Number" value="N/A" />
            <DetailItem label="PFA Number" value={pfaNumber} />
            <DetailItem label="Invoice Number" value={invoiceNumber} />
            <DetailItem label="Payment Number" value={refund.payment.paymentNumber} />
            <DetailItem label="Reason" value={refund.reason} />
          </dl>
        </CardBody>
      </Card>

      <Card padding="none" shadow>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Payment Snapshot</h3>
          <Badge variant={getPaymentStatusVariant(refund.payment.status)}>
            {getPaymentStatusLabel(refund.payment.status)}
          </Badge>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Payment Number" value={refund.payment.paymentNumber} />
            <DetailItem
              label="Method"
              value={getPaymentMethodLabel(refund.payment.paymentMethod)}
            />
            <DetailItem label="Amount" value={formatPaymentCurrency(refund.payment.amount)} />
            <DetailItem
              label="Payment Date"
              value={formatPaymentDate(refund.payment.paymentDate)}
            />
            <DetailItem label="PFA Number" value={pfaNumber} />
            <DetailItem label="Invoice Number" value={invoiceNumber} />
          </dl>
        </CardBody>
      </Card>

      <Card padding="none" shadow>
        <CardHeader className="px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Audit Information</h3>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem
              label="Created By"
              value={refund.createdBy ? 'Recorded by authorized user' : 'N/A'}
            />
            <DetailItem
              label="Updated By"
              value={refund.updatedBy ? 'Recorded by authorized user' : 'N/A'}
            />
            <DetailItem label="Created At" value={formatRefundDate(refund.createdAt)} />
            <DetailItem label="Updated At" value={formatRefundDate(refund.updatedAt)} />
            <DetailItem label="Version" value={String(refund.version)} />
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
              to={BILLING_ROUTES.PAYMENT_DETAIL(refund.paymentId)}
              className="rounded-md border border-gray-200 bg-white p-4 text-sm font-medium text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              View Payment {refund.payment.paymentNumber}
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
                No allocation record is linked to this refund.
              </div>
            )}
            <div className="rounded-md border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-600">
              Ledger workflow remains outside this module.
            </div>
          </div>
        </CardBody>
      </Card>

      <RefundProcessDialog
        open={processOpen}
        refund={refund}
        onClose={() => setProcessOpen(false)}
        onProcessed={(refundId) => {
          setProcessOpen(false);
          navigate(BILLING_ROUTES.REFUND_DETAIL(refundId));
        }}
      />
    </section>
  );
}
