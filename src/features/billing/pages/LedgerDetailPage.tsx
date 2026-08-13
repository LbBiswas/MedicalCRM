import { ArrowLeft, FileText } from 'lucide-react';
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
import { useLedger, usePfaNumberMap } from '../hooks';
import {
  formatLedgerCurrency,
  formatLedgerDate,
  getLedgerEntryTitle,
  getLedgerEventLabel,
  getLedgerEventTone,
  getLedgerPrimaryReference,
} from '../utils';

function DetailItem({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-gray-900">{value}</dd>
    </div>
  );
}

export default function LedgerDetailPage() {
  const { id } = useParams();
  const query = useLedger(id);
  const pfaNumberMap = usePfaNumberMap(query.data ? [query.data.pfaId] : []);

  if (!id) {
    return (
      <EmptyState title="Ledger event not found" description="No ledger event was selected." />
    );
  }

  if (query.isLoading) {
    return (
      <section className="space-y-6" aria-labelledby="ledger-detail-title">
        <Skeleton className="h-8 w-72" />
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
            title="Ledger event not found"
            description="The requested ledger event was not found or is no longer available."
          />
          <Link
            to={BILLING_ROUTES.LEDGER}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Ledger
          </Link>
        </div>
      );
    }
    return (
      <ErrorState
        title="Unable to load ledger event"
        description={apiError.message}
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (!query.data) {
    return (
      <EmptyState
        title="Ledger event not found"
        description="The requested ledger event was not found."
      />
    );
  }

  const ledger = query.data;
  const pfaNumber = ledger.pfa?.pfaNumber ?? pfaNumberMap[ledger.pfaId] ?? 'Loading PFA number...';
  const invoiceNumber = ledger.invoice?.invoiceNumber ?? 'N/A';
  const paymentNumber = ledger.payment?.paymentNumber ?? 'N/A';

  return (
    <section className="space-y-6" aria-labelledby="ledger-detail-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing / Financial Ledger</p>
          <h2 id="ledger-detail-title" className="mt-1 text-2xl font-bold text-gray-900">
            {getLedgerEntryTitle(ledger)}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Immutable ledger fact for {getLedgerPrimaryReference(ledger)}
          </p>
        </div>
        <Link
          to={BILLING_ROUTES.LEDGER}
          className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </Link>
      </div>

      <Card padding="none" shadow>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Ledger Fact</h3>
          <Badge variant={getLedgerEventTone(ledger.eventType)}>
            {getLedgerEventLabel(ledger.eventType)}
          </Badge>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Event Type" value={getLedgerEventLabel(ledger.eventType)} />
            <DetailItem label="Event Timestamp" value={formatLedgerDate(ledger.eventTimestamp)} />
            <DetailItem
              label="Amount"
              value={formatLedgerCurrency(ledger.amount, ledger.currencyCode)}
            />
            <DetailItem label="Currency" value={ledger.currencyCode} />
            <DetailItem label="Source Aggregate" value={ledger.sourceAggregate} />
            <DetailItem label="Business Reference" value={getLedgerPrimaryReference(ledger)} />
          </dl>
        </CardBody>
      </Card>

      <Card padding="none" shadow>
        <CardHeader className="px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Linked Records</h3>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="PFA Number" value={pfaNumber} />
            <DetailItem label="Invoice Number" value={invoiceNumber} />
            <DetailItem label="Payment Number" value={paymentNumber} />
          </dl>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              to={BILLING_ROUTES.PATIENT_ACCOUNT_DETAIL(ledger.pfaId)}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-blue-600 bg-white px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              Open PFA {pfaNumber}
            </Link>
            {ledger.invoiceId && ledger.invoice?.invoiceNumber && (
              <Link
                to={BILLING_ROUTES.INVOICE_DETAIL(ledger.invoice.invoiceNumber)}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-blue-600 bg-white px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Open Invoice {ledger.invoice.invoiceNumber}
              </Link>
            )}
            {ledger.paymentId && ledger.payment?.paymentNumber && (
              <Link
                to={BILLING_ROUTES.PAYMENT_DETAIL(ledger.paymentId)}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-blue-600 bg-white px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Open Payment {ledger.payment.paymentNumber}
              </Link>
            )}
          </div>
        </CardBody>
      </Card>

      <Card padding="none" shadow>
        <CardHeader className="px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Audit Information</h3>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem
              label="Actor"
              value={ledger.actorId ? 'Recorded by authorized user' : 'N/A'}
            />
            <DetailItem label="Correlation ID" value={ledger.correlationId ?? 'N/A'} />
            <DetailItem label="Created At" value={formatLedgerDate(ledger.createdAt)} />
          </dl>
          <p className="mt-4 rounded-md border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">
            This ledger event is immutable. Raw backend metadata and internal identifiers are
            intentionally hidden.
          </p>
        </CardBody>
      </Card>
    </section>
  );
}
