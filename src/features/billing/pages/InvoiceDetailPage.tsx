import { ArrowLeft, Ban } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  DataTable,
  Dialog,
  EmptyState,
  ErrorState,
  Skeleton,
  Textarea,
  notifySuccess,
} from '../../../components/shared';
import { usePermission } from '../../../hooks/usePermission';
import { normalizeApiError } from '../../../services/apiError';
import { BILLING_ROUTES } from '../constants';
import {
  BillingDocumentActions,
  BILLING_DOCUMENT_TEMPLATE_IDS,
  buildFinalBillDocumentContext,
  buildInvoiceDocumentContext,
} from '../documents';
import { useCancelInvoice, useInvoice, usePatientFinancialAccount } from '../hooks';
import {
  formatInvoiceCurrency,
  formatInvoiceDate,
  getInvoiceLineServiceName,
  getInvoicePatientName,
  getInvoiceStatusLabel,
  getInvoiceStatusVariant,
  isInvoiceCancellable,
} from '../utils';

function DetailItem({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-gray-900">{value}</dd>
    </div>
  );
}

export default function InvoiceDetailPage() {
  const { id } = useParams();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const query = useInvoice(id);
  const cancelMutation = useCancelInvoice(id ?? '');
  const canCancel = usePermission('billing.invoice.cancel');
  const pfaQuery = usePatientFinancialAccount(query.data?.pfaId);

  if (!id) {
    return <EmptyState title="Invoice not found" description="No invoice was selected." />;
  }

  if (query.isLoading) {
    return (
      <section className="space-y-6" aria-labelledby="invoice-detail-title">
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
            title="Invoice not found"
            description="The requested invoice was not found or is no longer available."
          />
          <Link
            to={BILLING_ROUTES.INVOICES}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Invoice List
          </Link>
        </div>
      );
    }

    return (
      <ErrorState
        title="Unable to load invoice"
        description={apiError.message}
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (!query.data) {
    return (
      <EmptyState title="Invoice not found" description="The requested invoice was not found." />
    );
  }

  const invoice = query.data;
  const patient = invoice.patient;
  const pfaNumber =
    pfaQuery.data?.pfaNumber ?? (pfaQuery.isLoading ? 'Loading PFA number...' : 'N/A');
  const patientName = getInvoicePatientName(invoice);
  const cancelError = cancelMutation.error
    ? normalizeApiError(cancelMutation.error).message
    : undefined;
  const showCancel = canCancel && isInvoiceCancellable(invoice.status);
  const invoiceDocumentContext = buildInvoiceDocumentContext(invoice, pfaNumber, patientName);
  const finalBillDocumentContext = buildFinalBillDocumentContext(invoice, pfaNumber, patientName);

  const submitCancel = () => {
    const reason = cancelReason.trim();
    if (!reason) {
      setReasonError('Cancellation reason is required.');
      return;
    }
    setReasonError('');
    cancelMutation.mutate(
      { expectedVersion: invoice.version, reason },
      {
        onSuccess: () => {
          notifySuccess('Invoice cancelled');
          setCancelOpen(false);
          setCancelReason('');
        },
      }
    );
  };

  return (
    <section className="space-y-6" aria-labelledby="invoice-detail-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing / Invoices</p>
          <h2 id="invoice-detail-title" className="mt-1 text-2xl font-bold text-gray-900">
            {invoice.invoiceNumber}
          </h2>
          <p className="mt-2 text-sm text-gray-600">Patient: {patientName}</p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <BillingDocumentActions
            templateId={BILLING_DOCUMENT_TEMPLATE_IDS.INVOICE}
            context={invoiceDocumentContext}
            permission="billing.invoice.read"
          />
          <BillingDocumentActions
            templateId={BILLING_DOCUMENT_TEMPLATE_IDS.FINAL_BILL}
            context={finalBillDocumentContext}
            permission="billing.invoice.read"
          />
          {showCancel && (
            <Button
              type="button"
              variant="danger"
              onClick={() => setCancelOpen(true)}
              leftIcon={<Ban className="h-4 w-4" aria-hidden="true" />}
            >
              Cancel Invoice
            </Button>
          )}
          <Link
            to={BILLING_ROUTES.INVOICES}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
        </div>
      </div>

      {cancelError && (
        <div
          className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          role="alert"
        >
          {cancelError}
        </div>
      )}

      <Card padding="none" shadow>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Invoice Summary</h3>
          <Badge variant={getInvoiceStatusVariant(invoice.status)}>
            {getInvoiceStatusLabel(invoice.status)}
          </Badge>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Invoice Number" value={invoice.invoiceNumber} />
            <DetailItem label="Invoice Date" value={formatInvoiceDate(invoice.invoiceDate)} />
            <DetailItem label="PFA Number" value={pfaNumber} />
            <DetailItem label="Patient" value={patientName} />
            <DetailItem label="Patient Number / UHID" value={patient?.patientId ?? 'N/A'} />
            <DetailItem label="Phone" value={patient?.phone ?? 'N/A'} />
            <DetailItem label="Gross Amount" value={formatInvoiceCurrency(invoice.grossAmount)} />
            <DetailItem label="Discount" value={formatInvoiceCurrency(invoice.discountAmount)} />
            <DetailItem label="Tax" value={formatInvoiceCurrency(invoice.taxAmount)} />
            <DetailItem
              label="Net Payable"
              value={formatInvoiceCurrency(invoice.netPayableAmount)}
            />
            <DetailItem label="Paid" value={formatInvoiceCurrency(invoice.paidAmount)} />
            <DetailItem
              label="Outstanding"
              value={formatInvoiceCurrency(invoice.outstandingAmount)}
            />
          </dl>
        </CardBody>
      </Card>

      <Card padding="none" shadow>
        <CardHeader className="px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Invoice Lines</h3>
        </CardHeader>
        <CardBody className="px-0 pb-0">
          <DataTable
            aria-label="Invoice lines"
            data={invoice.lines}
            getRowKey={(row) => row.id}
            emptyContent={
              <EmptyState
                title="No invoice lines found"
                description="This invoice does not contain lines."
              />
            }
            columns={[
              { id: 'lineNumber', header: 'Line', cell: (row) => String(row.lineNumber) },
              { id: 'service', header: 'Service', cell: (row) => getInvoiceLineServiceName(row) },
              { id: 'quantity', header: 'Quantity', cell: (row) => String(row.quantity) },
              {
                id: 'lineAmount',
                header: 'Line Amount',
                cell: (row) => formatInvoiceCurrency(row.lineAmount),
              },
              {
                id: 'discountAmount',
                header: 'Discount',
                cell: (row) => formatInvoiceCurrency(row.discountAmount),
              },
              {
                id: 'taxAmount',
                header: 'Tax',
                cell: (row) => formatInvoiceCurrency(row.taxAmount),
              },
              {
                id: 'createdAt',
                header: 'Created Date',
                cell: (row) => formatInvoiceDate(row.createdAt),
              },
            ]}
          />
        </CardBody>
      </Card>

      <Card padding="none" shadow>
        <CardHeader className="px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Audit Information</h3>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Created At" value={formatInvoiceDate(invoice.createdAt)} />
            <DetailItem label="Updated At" value={formatInvoiceDate(invoice.updatedAt)} />
            <DetailItem label="Version" value={String(invoice.version)} />
            <DetailItem label="Finalized By" value={invoice.finalizedBy ?? 'N/A'} />
            <DetailItem label="Finalized At" value={formatInvoiceDate(invoice.finalizedAt)} />
            <DetailItem label="Cancelled By" value={invoice.cancelledBy ?? 'N/A'} />
            <DetailItem label="Cancelled At" value={formatInvoiceDate(invoice.cancelledAt)} />
            <DetailItem label="Cancellation Reason" value={invoice.cancellationReason ?? 'N/A'} />
          </dl>
        </CardBody>
      </Card>

      <Dialog
        open={cancelOpen}
        title="Cancel invoice?"
        description="Cancelling an invoice requires a reason and uses the current invoice version for optimistic locking."
        onClose={() => setCancelOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setCancelOpen(false)}
              disabled={cancelMutation.isPending}
            >
              Close
            </Button>
            <Button variant="danger" onClick={submitCancel} loading={cancelMutation.isPending}>
              Cancel Invoice
            </Button>
          </div>
        }
      >
        <Textarea
          label="Cancellation reason"
          value={cancelReason}
          onChange={(event) => {
            setCancelReason(event.target.value);
            if (reasonError) setReasonError('');
          }}
          error={reasonError}
          maxLength={500}
          rows={4}
        />
      </Dialog>
    </section>
  );
}
