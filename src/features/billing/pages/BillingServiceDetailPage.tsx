import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Plus, Power, PowerOff, Save, Send, XCircle } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Badge,
  Button,
  DataTable,
  Dialog,
  EmptyState,
  ErrorState,
  Input,
  Select,
  Skeleton,
} from '../../../components/shared';
import { usePermission } from '../../../hooks/usePermission';
import { normalizeApiError } from '../../../services/apiError';
import { BILLING_PERMISSIONS, BILLING_ROUTES } from '../constants';
import {
  useActivateBillingServiceVersion,
  useApproveBillingServiceVersion,
  useBillingService,
  useCreateBillingServiceVersion,
  useDeactivateBillingServiceVersion,
  useRejectBillingServiceVersion,
  useSubmitBillingServiceVersion,
  useUpdateBillingService,
} from '../hooks';
import type { BillingApprovalStatus } from '../types';
import {
  formatCatalogCurrency,
  formatCatalogDate,
  getApprovalStatusVariant,
  getCatalogStatusVariant,
  toDateTimeLocalValue,
} from '../utils';

function CreateVersionDialog({
  onClose,
  open,
  serviceCode,
}: {
  readonly onClose: () => void;
  readonly open: boolean;
  readonly serviceCode: string;
}) {
  const mutation = useCreateBillingServiceVersion(serviceCode);
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [unit, setUnit] = useState('EACH');
  const [effectiveFrom, setEffectiveFrom] = useState(toDateTimeLocalValue(new Date()));
  const [effectiveTo, setEffectiveTo] = useState('');
  const [formError, setFormError] = useState<string | undefined>();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(undefined);
    mutation.mutate(
      {
        price: Number(price),
        unit: unit.trim().toUpperCase(),
        effectiveFrom: new Date(effectiveFrom).toISOString(),
        effectiveTo: effectiveTo ? new Date(effectiveTo).toISOString() : undefined,
      },
      {
        onSuccess: () => {
          setPrice('');
          setCurrency('INR');
          setUnit('EACH');
          setEffectiveFrom(toDateTimeLocalValue(new Date()));
          setEffectiveTo('');
          onClose();
        },
        onError: (error) => setFormError(normalizeApiError(error).message),
      }
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Create Billing Service Version"
      description="The version is created as draft and is not available to clinical charge capture until it is submitted, approved, and activated."
    >
      <form className="space-y-4" onSubmit={submit}>
        {formError && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{formError}</div>
        )}
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_160px]">
          <Input
            label={`Price (${currency === 'USD' ? '$' : '₹'})`}
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            required
          />
          <Select
            label="Currency"
            value={currency}
            onChange={(event) => setCurrency(event.target.value)}
            options={[
              { label: '₹', value: 'INR' },
              { label: '$', value: 'USD' },
            ]}
          />
        </div>
        {price && Number.isFinite(Number(price)) && (
          <div className="rounded-md border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">
            Price preview: {formatCatalogCurrency(Number(price), currency)}
          </div>
        )}
        <Input
          label="Unit"
          value={unit}
          onChange={(event) => setUnit(event.target.value)}
          required
        />
        <Input
          label="Effective From"
          type="datetime-local"
          value={effectiveFrom}
          onChange={(event) => setEffectiveFrom(event.target.value)}
          required
        />
        <Input
          label="Effective To"
          type="datetime-local"
          value={effectiveTo}
          onChange={(event) => setEffectiveTo(event.target.value)}
          helperText="Optional. Approved effective periods cannot overlap."
        />
        <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          New versions remain draft until submitted for approval.
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            Save Version
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function VersionLifecycleDialog({
  action,
  onClose,
  onConfirm,
  open,
  pending,
  versionNumber,
}: {
  readonly action: 'approve' | 'reject' | 'activate' | 'deactivate';
  readonly onClose: () => void;
  readonly onConfirm: (reason?: string) => void;
  readonly open: boolean;
  readonly pending: boolean;
  readonly versionNumber: number;
}) {
  const [reason, setReason] = useState('');
  const requiresReason = action === 'reject';
  const title = `${action.charAt(0).toUpperCase()}${action.slice(1)} Version v${versionNumber}`;

  useEffect(() => {
    if (open) setReason('');
  }, [open]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      description="This governed action updates Billing Service Version lifecycle state."
    >
      <div className="space-y-4">
        {requiresReason && (
          <Input
            label="Rejection Reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            required
          />
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            loading={pending}
            onClick={() => onConfirm(reason.trim())}
            disabled={requiresReason && reason.trim().length < 3}
          >
            Confirm
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

function resolutionStatus(serviceStatus: string, approvalStatus: BillingApprovalStatus): string {
  if (approvalStatus === 'APPROVED' && serviceStatus === 'ACTIVE') return 'ACTIVE';
  if (approvalStatus === 'APPROVED' && serviceStatus === 'INACTIVE') return 'INACTIVE';
  return 'NOT ACTIVE';
}

export default function BillingServiceDetailPage() {
  const navigate = useNavigate();
  const { serviceCode } = useParams();
  const canUpdate = usePermission(BILLING_PERMISSIONS.SERVICES_UPDATE);
  const canCreateVersion = usePermission(BILLING_PERMISSIONS.SERVICE_VERSIONS_CREATE);
  const canSubmitVersion = usePermission(BILLING_PERMISSIONS.SERVICE_VERSIONS_SUBMIT);
  const canApproveVersion = usePermission(BILLING_PERMISSIONS.SERVICE_VERSIONS_APPROVE);
  const canRejectVersion = usePermission(BILLING_PERMISSIONS.SERVICE_VERSIONS_REJECT);
  const canActivateVersion = usePermission(BILLING_PERMISSIONS.SERVICE_VERSIONS_ACTIVATE);
  const canDeactivateVersion = usePermission(BILLING_PERMISSIONS.SERVICE_VERSIONS_DEACTIVATE);
  const query = useBillingService(serviceCode);
  const mutation = useUpdateBillingService(serviceCode ?? '');
  const submitVersion = useSubmitBillingServiceVersion(serviceCode ?? '');
  const approveVersion = useApproveBillingServiceVersion(serviceCode ?? '');
  const rejectVersion = useRejectBillingServiceVersion(serviceCode ?? '');
  const activateVersion = useActivateBillingServiceVersion(serviceCode ?? '');
  const deactivateVersion = useDeactivateBillingServiceVersion(serviceCode ?? '');
  const [versionOpen, setVersionOpen] = useState(false);
  const [lifecycleAction, setLifecycleAction] = useState<{
    readonly action: 'approve' | 'reject' | 'activate' | 'deactivate';
    readonly versionNumber: number;
  } | null>(null);
  const [serviceName, setServiceName] = useState('');
  const [category, setCategory] = useState('');
  const [formError, setFormError] = useState<string | undefined>();

  useEffect(() => {
    if (query.data) {
      setServiceName(query.data.serviceName);
      setCategory(query.data.category);
    }
  }, [query.data]);

  const submitService = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(undefined);
    mutation.mutate(
      {
        serviceName: serviceName.trim(),
        category: category.trim().toUpperCase(),
      },
      {
        onError: (error) => setFormError(normalizeApiError(error).message),
      }
    );
  };

  if (query.isLoading) {
    return <Skeleton className="h-48 w-full" />;
  }

  if (query.isError || !query.data) {
    return (
      <ErrorState
        title="Unable to load billing service"
        description={query.error instanceof Error ? query.error.message : 'The request failed.'}
        onRetry={() => void query.refetch()}
      />
    );
  }

  const service = query.data;
  const lifecyclePending =
    approveVersion.isPending ||
    rejectVersion.isPending ||
    activateVersion.isPending ||
    deactivateVersion.isPending;
  const lifecycleError =
    submitVersion.error ||
    approveVersion.error ||
    rejectVersion.error ||
    activateVersion.error ||
    deactivateVersion.error;

  const openLifecycleDialog = (
    action: 'approve' | 'reject' | 'activate' | 'deactivate',
    versionNumber: number
  ) => {
    setLifecycleAction({ action, versionNumber });
  };

  const confirmLifecycleAction = (reason?: string) => {
    if (!lifecycleAction) return;
    const callbacks = {
      onSuccess: () => setLifecycleAction(null),
      onError: () => undefined,
    };
    if (lifecycleAction.action === 'approve')
      approveVersion.mutate(lifecycleAction.versionNumber, callbacks);
    if (lifecycleAction.action === 'reject') {
      rejectVersion.mutate(
        { versionNumber: lifecycleAction.versionNumber, reason: reason ?? '' },
        callbacks
      );
    }
    if (lifecycleAction.action === 'activate')
      activateVersion.mutate(lifecycleAction.versionNumber, callbacks);
    if (lifecycleAction.action === 'deactivate')
      deactivateVersion.mutate(lifecycleAction.versionNumber, callbacks);
  };

  return (
    <section className="space-y-6" aria-labelledby="billing-service-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Billing / Catalog</p>
          <h2 id="billing-service-title" className="mt-1 text-2xl font-bold text-gray-900">
            {service.serviceCode}
          </h2>
          <p className="mt-2 text-sm text-gray-600">{service.serviceName}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() => navigate(BILLING_ROUTES.SERVICES)}
            leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
          >
            Back
          </Button>
          {canCreateVersion && (
            <Button
              onClick={() => setVersionOpen(true)}
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              Create Version
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <form className="rounded-lg border border-gray-200 bg-white p-4" onSubmit={submitService}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-gray-900">Service Information</h3>
            <Badge variant={getCatalogStatusVariant(service.status)}>{service.status}</Badge>
          </div>
          {formError && (
            <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{formError}</div>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="Service Code" value={service.serviceCode} disabled />
            <Input
              label="Service Name"
              value={serviceName}
              onChange={(event) => setServiceName(event.target.value)}
              disabled={!canUpdate}
            />
            <Input
              label="Category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              disabled={!canUpdate}
            />
            <Input label="Version Count" value={String(service.versionCount)} disabled />
          </div>
          {canUpdate && (
            <div className="mt-4 flex justify-end">
              <Button
                type="submit"
                loading={mutation.isPending}
                leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
              >
                Save Metadata
              </Button>
            </div>
          )}
        </form>

        <aside className="rounded-lg border border-gray-200 bg-white p-4">
          <h3 className="text-base font-semibold text-gray-900">Foundation Boundary</h3>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="font-medium text-gray-700">Currency</dt>
              <dd className="text-gray-600">
                Create-version entry supports INR and USD display; BillingServiceVersion persists
                amount and unit.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-gray-700">Approval</dt>
              <dd className="text-gray-600">
                Draft versions require submit, approval, and activation before clinical charge
                capture can resolve them.
              </dd>
            </div>
          </dl>
        </aside>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white">
        {lifecycleError && (
          <div className="border-b border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {normalizeApiError(lifecycleError).message}
          </div>
        )}
        <DataTable
          aria-label="Billing service version history"
          data={service.versions}
          getRowKey={(row) => `${service.serviceCode}-v${row.versionNumber}`}
          emptyContent={
            <EmptyState
              title="No versions found"
              description="Create a draft version to enter price, unit, and effective dates."
            />
          }
          columns={[
            { id: 'version', header: 'Version', cell: (row) => `v${row.versionNumber}` },
            { id: 'price', header: 'Price', cell: (row) => formatCatalogCurrency(row.price) },
            { id: 'unit', header: 'Unit', cell: (row) => row.unit },
            {
              id: 'effectiveFrom',
              header: 'Effective From',
              cell: (row) => formatCatalogDate(row.effectiveFrom),
            },
            {
              id: 'effectiveTo',
              header: 'Effective To',
              cell: (row) => formatCatalogDate(row.effectiveTo),
            },
            {
              id: 'approvalStatus',
              header: 'Approval',
              cell: (row) => (
                <Badge variant={getApprovalStatusVariant(row.approvalStatus)}>
                  {row.approvalStatus}
                </Badge>
              ),
            },
            {
              id: 'resolutionStatus',
              header: 'Resolution',
              cell: (row) => (
                <Badge
                  variant={
                    resolutionStatus(service.status, row.approvalStatus) === 'ACTIVE'
                      ? 'success'
                      : 'default'
                  }
                >
                  {resolutionStatus(service.status, row.approvalStatus)}
                </Badge>
              ),
            },
            {
              id: 'actions',
              header: 'Actions',
              cell: (row) => (
                <div className="flex flex-wrap justify-end gap-2">
                  {row.approvalStatus === 'DRAFT' && canSubmitVersion && (
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={submitVersion.isPending}
                      onClick={() => submitVersion.mutate(row.versionNumber)}
                      leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
                    >
                      Submit
                    </Button>
                  )}
                  {row.approvalStatus === 'PENDING' && canApproveVersion && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => openLifecycleDialog('approve', row.versionNumber)}
                      leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                    >
                      Approve
                    </Button>
                  )}
                  {row.approvalStatus === 'PENDING' && canRejectVersion && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => openLifecycleDialog('reject', row.versionNumber)}
                      leftIcon={<XCircle className="h-4 w-4" aria-hidden="true" />}
                    >
                      Reject
                    </Button>
                  )}
                  {row.approvalStatus === 'APPROVED' &&
                    service.status !== 'ACTIVE' &&
                    canActivateVersion && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => openLifecycleDialog('activate', row.versionNumber)}
                        leftIcon={<Power className="h-4 w-4" aria-hidden="true" />}
                      >
                        Activate
                      </Button>
                    )}
                  {row.approvalStatus === 'APPROVED' &&
                    service.status === 'ACTIVE' &&
                    canDeactivateVersion && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => openLifecycleDialog('deactivate', row.versionNumber)}
                        leftIcon={<PowerOff className="h-4 w-4" aria-hidden="true" />}
                      >
                        Deactivate
                      </Button>
                    )}
                </div>
              ),
            },
          ]}
        />
      </div>

      <CreateVersionDialog
        open={versionOpen}
        onClose={() => setVersionOpen(false)}
        serviceCode={service.serviceCode}
      />
      {lifecycleAction && (
        <VersionLifecycleDialog
          action={lifecycleAction.action}
          onClose={() => setLifecycleAction(null)}
          onConfirm={confirmLifecycleAction}
          open
          pending={lifecyclePending}
          versionNumber={lifecycleAction.versionNumber}
        />
      )}
    </section>
  );
}
