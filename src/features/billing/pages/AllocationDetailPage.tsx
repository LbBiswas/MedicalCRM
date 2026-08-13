import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  ErrorState,
  Skeleton,
} from '../../../components/shared';
import { normalizeApiError } from '../../../services/apiError';
import { BILLING_ROUTES } from '../constants';
import { useAllocation, usePfaNumberMap } from '../hooks';
import {
  formatPaymentCurrency,
  formatPaymentDate,
  getAllocationStatusLabel,
  getAllocationStatusVariant,
} from '../utils';

function DetailItem({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-gray-900">{value}</dd>
    </div>
  );
}

export default function AllocationDetailPage() {
  const { id } = useParams();
  const query = useAllocation(id);
  const pfaNumberMap = usePfaNumberMap(query.data ? [query.data.payment.pfaId] : []);

  if (!id) {
    return <EmptyState title="Allocation not found" description="No allocation was provided." />;
  }

  if (query.isLoading) {
    return (
      <section className="space-y-6" aria-labelledby="allocation-detail-title">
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
            title="Allocation not found"
            description="The requested allocation was not found or is no longer available."
          />
          <Link
            to={BILLING_ROUTES.ALLOCATIONS}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Allocations
          </Link>
        </div>
      );
    }
    return (
      <ErrorState
        title="Unable to load allocation"
        description={apiError.message}
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (!query.data) {
    return (
      <EmptyState
        title="Allocation not found"
        description="The requested allocation was not found."
      />
    );
  }

  const allocation = query.data;
  const pfaNumber = pfaNumberMap[allocation.payment.pfaId] ?? 'Loading PFA number...';

  return (
    <section className="space-y-6" aria-labelledby="allocation-detail-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing / Payment Allocations</p>
          <h2 id="allocation-detail-title" className="mt-1 text-2xl font-bold text-gray-900">
            {allocation.allocationNumber}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {formatPaymentCurrency(allocation.amount)} applied from{' '}
            {allocation.payment.paymentNumber} to {allocation.invoice.invoiceNumber}
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Link
            to={BILLING_ROUTES.ALLOCATIONS}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
          <Link
            to={BILLING_ROUTES.PAYMENT_DETAIL(allocation.paymentId)}
            className="inline-flex items-center justify-center rounded-md border border-blue-600 bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            View Payment
          </Link>
        </div>
      </div>

      <Card padding="none" shadow>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Allocation Summary</h3>
          <Badge variant={getAllocationStatusVariant(allocation.status)}>
            {getAllocationStatusLabel(allocation.status)}
          </Badge>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Allocation Number" value={allocation.allocationNumber} />
            <DetailItem label="Payment Number" value={allocation.payment.paymentNumber} />
            <DetailItem label="Invoice Number" value={allocation.invoice.invoiceNumber} />
            <DetailItem label="PFA Number" value={pfaNumber} />
            <DetailItem label="Allocated Amount" value={formatPaymentCurrency(allocation.amount)} />
            <DetailItem
              label="Allocation Date"
              value={formatPaymentDate(allocation.allocationDate)}
            />
            <DetailItem label="Payment Status" value={allocation.payment.status} />
            <DetailItem label="Invoice Status" value={allocation.invoice.status} />
            <DetailItem
              label="Invoice Outstanding"
              value={formatPaymentCurrency(allocation.invoice.outstandingAmount)}
            />
          </dl>
        </CardBody>
      </Card>

      <Card padding="none" shadow>
        <CardHeader className="px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Notes and Audit</h3>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Reason" value={allocation.reason ?? 'N/A'} />
            <DetailItem label="Created At" value={formatPaymentDate(allocation.createdAt)} />
            <DetailItem
              label="Created By"
              value={allocation.createdBy ? 'Recorded by authorized user' : 'N/A'}
            />
          </dl>
        </CardBody>
      </Card>

      <Card padding="none" shadow>
        <CardHeader className="px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Related Workflows</h3>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <div className="rounded-md border border-dashed border-gray-300 bg-gray-50 p-4">
            <h4 className="text-sm font-semibold text-gray-900">Receipt</h4>
            <p className="mt-2 text-sm text-gray-600">
              Receipt workflow remains outside this allocation module. No receipt action is exposed
              here.
            </p>
          </div>
        </CardBody>
      </Card>
    </section>
  );
}
