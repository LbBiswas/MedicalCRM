import { ArrowLeft, CheckCircle2, Edit, ReceiptText, Send, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  notifySuccess,
  Skeleton,
} from '../../../components/shared';
import { usePermission } from '../../../hooks/usePermission';
import { normalizeApiError } from '../../../services/apiError';
import { BILLING_ROUTES, CHARGE_SHEET_STATUS } from '../constants';
import {
  useChargeSheet,
  useCreateInvoiceFromChargeSheet,
  useDeleteChargeSheet,
  usePostChargeSheet,
  useSubmitChargeSheet,
  useVerifyChargeSheet,
} from '../hooks';
import {
  formatChargeSheetCurrency,
  formatChargeSheetDate,
  formatChargeSheetSourceModule,
  getChargeSheetItemServiceName,
  getChargeSheetPatientName,
  getChargeSheetStatusLabel,
  getChargeSheetStatusVariant,
} from '../utils';

function DetailItem({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-gray-900">{value}</dd>
    </div>
  );
}

type LifecycleAction = 'submit' | 'verify' | 'post' | 'delete' | 'generateInvoice';

const actionCopy: Record<
  LifecycleAction,
  { readonly title: string; readonly description: string; readonly confirm: string }
> = {
  delete: {
    confirm: 'Delete',
    description:
      'This will soft delete the charge sheet and set it to Cancelled when allowed by the backend.',
    title: 'Delete charge sheet?',
  },
  generateInvoice: {
    confirm: 'Generate Invoice',
    description:
      'This will generate an invoice from the posted charge sheet using the frozen invoice contract.',
    title: 'Generate invoice?',
  },
  post: {
    confirm: 'Post',
    description:
      'This will post the verified charge sheet. Posting status fields are not assumed to change.',
    title: 'Post charge sheet?',
  },
  submit: {
    confirm: 'Submit',
    description: 'This will submit the draft charge sheet for verification.',
    title: 'Submit charge sheet?',
  },
  verify: {
    confirm: 'Verify',
    description: 'This will verify the submitted charge sheet.',
    title: 'Verify charge sheet?',
  },
};

export default function ChargeSheetDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [action, setAction] = useState<LifecycleAction | null>(null);
  const query = useChargeSheet(id);
  const generateInvoiceMutation = useCreateInvoiceFromChargeSheet();
  const submitMutation = useSubmitChargeSheet(id ?? '');
  const verifyMutation = useVerifyChargeSheet(id ?? '');
  const postMutation = usePostChargeSheet(id ?? '');
  const deleteMutation = useDeleteChargeSheet(id ?? '');
  const canUpdate = usePermission('billing.charge-sheet.update');
  const canDelete = usePermission('billing.charge-sheet.delete');
  const canFinalize = usePermission('billing.charge-sheet.finalize');
  const canGenerateInvoice = usePermission('billing.invoice.create');

  if (!id) {
    return (
      <EmptyState title="Charge sheet not found" description="No charge sheet was selected." />
    );
  }

  if (query.isLoading) {
    return (
      <section className="space-y-6" aria-labelledby="charge-sheet-detail-title">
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
            title="Charge sheet not found"
            description="The requested charge sheet was not found or is no longer available."
          />
          <Link
            to={BILLING_ROUTES.CHARGE_SHEETS}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Charge Sheet List
          </Link>
        </div>
      );
    }

    return (
      <ErrorState
        title="Unable to load charge sheet"
        description={apiError.message}
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (!query.data) {
    return (
      <EmptyState
        title="Charge sheet not found"
        description="The requested charge sheet was not found."
      />
    );
  }

  const chargeSheet = query.data;
  const patient = chargeSheet.patient;
  const versionPayload = { expectedVersion: chargeSheet.version };
  const lifecycleMutation =
    action === 'submit'
      ? submitMutation
      : action === 'verify'
        ? verifyMutation
        : action === 'post'
          ? postMutation
          : deleteMutation;
  const mutationError =
    submitMutation.error ??
    verifyMutation.error ??
    postMutation.error ??
    deleteMutation.error ??
    generateInvoiceMutation.error;
  const mutationErrorMessage = mutationError ? normalizeApiError(mutationError).message : undefined;

  const runAction = () => {
    if (!action) return;
    if (action === 'generateInvoice') {
      generateInvoiceMutation.mutate(
        { chargeSheetId: chargeSheet.id },
        {
          onSuccess: (invoice) => {
            notifySuccess('Invoice generated');
            setAction(null);
            navigate(BILLING_ROUTES.INVOICE_DETAIL(invoice.invoiceNumber));
          },
        }
      );
      return;
    }
    lifecycleMutation.mutate(versionPayload, {
      onSuccess: () => {
        setAction(null);
        void query.refetch();
      },
    });
  };

  return (
    <section className="space-y-6" aria-labelledby="charge-sheet-detail-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing / Charge Sheets</p>
          <h2 id="charge-sheet-detail-title" className="mt-1 text-2xl font-bold text-gray-900">
            {chargeSheet.chargeSheetNumber}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Patient: {getChargeSheetPatientName(chargeSheet)}
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {chargeSheet.status === CHARGE_SHEET_STATUS.DRAFT && canUpdate && (
            <Link
              to={BILLING_ROUTES.CHARGE_SHEET_EDIT(chargeSheet.id)}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <Edit className="h-4 w-4" aria-hidden="true" />
              Edit Draft
            </Link>
          )}
          {chargeSheet.status === CHARGE_SHEET_STATUS.DRAFT && canUpdate && (
            <Button
              type="button"
              onClick={() => setAction('submit')}
              leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
            >
              Submit
            </Button>
          )}
          {chargeSheet.status === CHARGE_SHEET_STATUS.SUBMITTED && canFinalize && (
            <Button
              type="button"
              onClick={() => setAction('verify')}
              leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
            >
              Verify
            </Button>
          )}
          {chargeSheet.status === CHARGE_SHEET_STATUS.VERIFIED && canFinalize && (
            <Button
              type="button"
              onClick={() => setAction('post')}
              leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
            >
              Post
            </Button>
          )}
          {(chargeSheet.status === CHARGE_SHEET_STATUS.DRAFT ||
            chargeSheet.status === CHARGE_SHEET_STATUS.SUBMITTED) &&
            canDelete && (
              <Button
                type="button"
                variant="danger"
                onClick={() => setAction('delete')}
                leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
              >
                Delete
              </Button>
            )}
          {chargeSheet.status === CHARGE_SHEET_STATUS.POSTED && canGenerateInvoice && (
            <Button
              type="button"
              onClick={() => setAction('generateInvoice')}
              leftIcon={<ReceiptText className="h-4 w-4" aria-hidden="true" />}
            >
              Generate Invoice
            </Button>
          )}
          <Link
            to={BILLING_ROUTES.CHARGE_SHEETS}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
        </div>
      </div>

      {mutationErrorMessage && (
        <div
          className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          role="alert"
        >
          {mutationErrorMessage}
        </div>
      )}

      <Card padding="none" shadow>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Charge Sheet Summary</h3>
          <Badge variant={getChargeSheetStatusVariant(chargeSheet.status)}>
            {getChargeSheetStatusLabel(chargeSheet.status)}
          </Badge>
        </CardHeader>
        <CardBody className="px-6 pb-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Charge Sheet Number" value={chargeSheet.chargeSheetNumber} />
            <DetailItem label="Patient" value={getChargeSheetPatientName(chargeSheet)} />
            <DetailItem label="Patient Number / UHID" value={patient?.patientId ?? 'N/A'} />
            <DetailItem
              label="Source Module"
              value={formatChargeSheetSourceModule(chargeSheet.sourceModule)}
            />
            <DetailItem label="Source Reference" value={chargeSheet.sourceReference ?? 'N/A'} />
            <DetailItem
              label="Total Amount"
              value={formatChargeSheetCurrency(chargeSheet.totalAmount)}
            />
          </dl>
        </CardBody>
      </Card>

      <Card padding="none" shadow>
        <CardHeader className="px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">Charge Items</h3>
        </CardHeader>
        <CardBody className="px-0 pb-0">
          <DataTable
            aria-label="Charge sheet items"
            data={chargeSheet.items}
            getRowKey={(row) => row.id}
            emptyContent={
              <EmptyState
                title="No charge items found"
                description="This charge sheet does not contain charge items."
              />
            }
            columns={[
              { id: 'chargeNumber', header: 'Charge Number', cell: (row) => row.chargeNumber },
              {
                id: 'service',
                header: 'Service',
                cell: (row) => getChargeSheetItemServiceName(row),
              },
              { id: 'quantity', header: 'Quantity', cell: (row) => String(row.quantity) },
              {
                id: 'amount',
                header: 'Amount',
                cell: (row) => formatChargeSheetCurrency(row.amount),
              },
              {
                id: 'status',
                header: 'Status',
                cell: (row) => (
                  <Badge variant="outline">{getChargeSheetStatusLabel(row.status)}</Badge>
                ),
              },
              { id: 'postingStatus', header: 'Posting Status', cell: (row) => row.postingStatus },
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
            <DetailItem label="Created At" value={formatChargeSheetDate(chargeSheet.createdAt)} />
            <DetailItem label="Updated At" value={formatChargeSheetDate(chargeSheet.updatedAt)} />
            <DetailItem label="Version" value={String(chargeSheet.version)} />
            <DetailItem label="Verified By" value={chargeSheet.verifiedBy ?? 'N/A'} />
            <DetailItem label="Verified At" value={formatChargeSheetDate(chargeSheet.verifiedAt)} />
            <DetailItem label="Cancelled By" value={chargeSheet.cancelledBy ?? 'N/A'} />
            <DetailItem
              label="Cancelled At"
              value={formatChargeSheetDate(chargeSheet.cancelledAt)}
            />
            <DetailItem
              label="Cancellation Reason"
              value={chargeSheet.cancellationReason ?? 'N/A'}
            />
          </dl>
        </CardBody>
      </Card>

      <ConfirmDialog
        open={Boolean(action)}
        title={action ? actionCopy[action].title : ''}
        description={action ? actionCopy[action].description : ''}
        confirmText={action ? actionCopy[action].confirm : 'Confirm'}
        cancelText="Cancel"
        loading={
          action === 'generateInvoice'
            ? generateInvoiceMutation.isPending
            : lifecycleMutation.isPending
        }
        onCancel={() => setAction(null)}
        onConfirm={runAction}
      />
    </section>
  );
}
