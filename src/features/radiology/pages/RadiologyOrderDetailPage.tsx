import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { radiologyApi } from '../api/radiologyApi';
import { RadiologyServiceChargePreview } from '../components/RadiologyServiceChargePreview';
import { RADIOLOGY_ROUTES, RADIOLOGY_STATUS_LABELS } from '../constants';
import type { RadiologyOrderStatus } from '../types';
import { getRadiologyOrderDetailActionAvailability } from '../utils/orderLifecycle';

export default function RadiologyOrderDetailPage() {
  const { id = '' } = useParams();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<RadiologyOrderStatus>('SCHEDULED');
  const [reason, setReason] = useState('');
  const [resultText, setResultText] = useState('');
  const [findings, setFindings] = useState('');
  const [impression, setImpression] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const [createdResultId, setCreatedResultId] = useState('');
  const [createdResultVersion, setCreatedResultVersion] = useState(1);

  const orderQuery = useQuery({
    queryKey: ['radiology-order', id],
    queryFn: () => radiologyApi.getOrder(id),
    enabled: Boolean(id),
  });
  const approvedHistoryQuery = useQuery({
    queryKey: ['patient-radiology-history', orderQuery.data?.patient?.patientId],
    queryFn: () => radiologyApi.patientHistory(orderQuery.data?.patient?.patientId ?? ''),
    enabled: Boolean(orderQuery.data?.patient?.patientId),
  });
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['radiology-order', id] });
  const currentStatus = orderQuery.data?.status;
  const actionAvailability = useMemo(
    () => getRadiologyOrderDetailActionAvailability(currentStatus),
    [currentStatus]
  );
  const nextStatuses = actionAvailability.nextStatusOptions;

  useEffect(() => {
    if (currentStatus) setStatus(nextStatuses[0] ?? currentStatus);
  }, [nextStatuses, currentStatus]);

  const statusMutation = useMutation({
    mutationFn: () =>
      radiologyApi.updateOrderStatus(orderQuery.data?.id ?? '', {
        status,
        reason: reason || undefined,
        expectedVersion: orderQuery.data?.version ?? 0,
      }),
    onSuccess: invalidate,
  });
  const cancelMutation = useMutation({
    mutationFn: () =>
      radiologyApi.cancelOrder(orderQuery.data?.id ?? '', {
        cancellationReason: reason || 'Cancelled by operator',
        expectedVersion: orderQuery.data?.version ?? 0,
      }),
    onSuccess: invalidate,
  });
  const resultMutation = useMutation({
    mutationFn: () =>
      radiologyApi.enterResult(orderQuery.data?.items[0]?.id ?? '', {
        resultText,
        findings,
        impression,
        recommendation,
      }),
    onSuccess: (result) => {
      setCreatedResultId(result.id);
      setCreatedResultVersion(result.version);
      invalidate();
    },
  });
  const approveMutation = useMutation({
    mutationFn: () =>
      radiologyApi.approveResult(createdResultId, {
        expectedVersion: createdResultVersion,
        approvalNotes: reason || undefined,
      }),
    onSuccess: invalidate,
  });

  const submitResult = (event: FormEvent) => {
    event.preventDefault();
    resultMutation.mutate();
  };

  if (orderQuery.isLoading)
    return <main className="p-6 text-slate-600">Loading radiology order...</main>;
  if (orderQuery.error || !orderQuery.data)
    return <main className="p-6 text-red-600">Unable to load radiology order.</main>;

  const order = orderQuery.data;
  const approvedResult = approvedHistoryQuery.data?.content.find(
    (result) => result.orderNumber === order.orderNumber
  );

  return (
    <main className="space-y-6 p-6">
      <nav className="text-sm text-slate-500">
        <Link to={RADIOLOGY_ROUTES.ORDERS} className="text-blue-600">
          Radiology
        </Link>{' '}
        / {order.orderNumber}
      </nav>
      <header className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Radiology Order {order.orderNumber}
          </h1>
          {order.patient ? (
            <Link
              className="text-sm text-blue-600 hover:underline"
              to={RADIOLOGY_ROUTES.PATIENT_HISTORY(order.patient.patientId)}
            >
              {order.patient.patientId} - {order.patient.firstName} {order.patient.lastName}
            </Link>
          ) : (
            <p className="text-sm text-slate-600">Patient unavailable</p>
          )}
        </div>
        <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
          {RADIOLOGY_STATUS_LABELS[order.status]}
        </span>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold">Order Summary</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div>
              <dt className="text-slate-500">Priority</dt>
              <dd>{order.priority}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Order Date</dt>
              <dd>{new Date(order.orderDate).toLocaleString()}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Scheduled</dt>
              <dd>
                {order.scheduledAt ? new Date(order.scheduledAt).toLocaleString() : 'Not scheduled'}
              </dd>
            </div>
          </dl>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold">Doctor</h2>
          <p className="mt-3 text-sm">
            {order.doctor
              ? `${order.doctor.doctorCode ?? ''} ${order.doctor.firstName} ${order.doctor.lastName}`
              : 'Not assigned'}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold">Notes</h2>
          <p className="mt-3 text-sm text-slate-700">{order.notes || 'No notes recorded.'}</p>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-semibold">Order Items</h2>
        <div className="mt-3 divide-y divide-slate-100">
          {order.items.map((item) => (
            <div key={item.id} className="grid gap-2 py-3 text-sm md:grid-cols-4">
              <span className="font-medium">
                {item.serviceNumberSnapshot ?? item.testCodeSnapshot}
              </span>
              <span>{item.serviceNameSnapshot ?? item.testNameSnapshot}</span>
              <span>{item.serviceCategorySnapshot ?? item.categorySnapshot}</span>
              <span>{RADIOLOGY_STATUS_LABELS[item.status]}</span>
              <div className="md:col-span-4">
                <RadiologyServiceChargePreview
                  serviceNumber={item.serviceNumberSnapshot}
                  tone="inline"
                />
              </div>
              {item.preparationInstructionsSnapshot ? (
                <span className="text-slate-600 md:col-span-2">
                  Preparation: {item.preparationInstructionsSnapshot}
                </span>
              ) : null}
              {item.estimatedDurationMinutesSnapshot ? (
                <span className="text-slate-600">
                  Duration: {item.estimatedDurationMinutesSnapshot} min
                </span>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {approvedResult ? (
        <section className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-4 shadow-sm">
          <div className="flex flex-col gap-1 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="font-semibold text-emerald-950">Approved Result</h2>
              <p className="text-sm text-emerald-700">
                {approvedResult.approvedAt
                  ? `Approved ${new Date(approvedResult.approvedAt).toLocaleString()}`
                  : 'Approved result available'}
              </p>
            </div>
            <span className="w-fit rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              RESULT APPROVED
            </span>
          </div>
          <dl className="mt-4 grid gap-4 text-sm md:grid-cols-2">
            <div>
              <dt className="font-medium text-slate-600">Result Text</dt>
              <dd className="mt-1 whitespace-pre-wrap text-slate-900">
                {approvedResult.resultText || 'Not recorded'}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-600">Findings</dt>
              <dd className="mt-1 whitespace-pre-wrap text-slate-900">
                {approvedResult.findings || 'Not recorded'}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-600">Impression</dt>
              <dd className="mt-1 whitespace-pre-wrap text-slate-900">
                {approvedResult.impression || 'Not recorded'}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-600">Recommendation</dt>
              <dd className="mt-1 whitespace-pre-wrap text-slate-900">
                {approvedResult.recommendation || 'Not recorded'}
              </dd>
            </div>
          </dl>
        </section>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-2">
        {actionAvailability.canUpdateStatus || actionAvailability.canCancelOrder ? (
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Status Update</h2>
            <div className="mt-3 grid gap-3">
              {actionAvailability.canUpdateStatus ? (
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value as RadiologyOrderStatus)}
                  className="rounded-md border border-slate-300 px-3 py-2"
                >
                  {nextStatuses.map((value) => (
                    <option key={value} value={value}>
                      {RADIOLOGY_STATUS_LABELS[value]}
                    </option>
                  ))}
                </select>
              ) : null}
              <input
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className="rounded-md border border-slate-300 px-3 py-2"
                placeholder="Reason or notes"
              />
              {statusMutation.error ? (
                <p className="text-sm text-red-600">
                  Unable to update status. Select the next valid lifecycle step and try again.
                </p>
              ) : null}
              {cancelMutation.error ? (
                <p className="text-sm text-red-600">
                  Unable to cancel this order from the current status.
                </p>
              ) : null}
              <div className="flex gap-2">
                {actionAvailability.canUpdateStatus ? (
                  <button
                    onClick={() => statusMutation.mutate()}
                    disabled={statusMutation.isPending}
                    className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                  >
                    Update Status
                  </button>
                ) : null}
                {actionAvailability.canCancelOrder ? (
                  <button
                    onClick={() => cancelMutation.mutate()}
                    disabled={cancelMutation.isPending}
                    className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 disabled:opacity-60"
                  >
                    Cancel Order
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {actionAvailability.canEnterResult || actionAvailability.canApproveResult ? (
          <form
            onSubmit={submitResult}
            className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
          >
            <h2 className="font-semibold">Result Entry</h2>
            <div className="mt-3 grid gap-3">
              {actionAvailability.canEnterResult ? (
                <>
                  <textarea
                    value={resultText}
                    onChange={(event) => setResultText(event.target.value)}
                    className="min-h-20 rounded-md border border-slate-300 px-3 py-2"
                    placeholder="Result text"
                  />
                  <textarea
                    value={findings}
                    onChange={(event) => setFindings(event.target.value)}
                    className="min-h-20 rounded-md border border-slate-300 px-3 py-2"
                    placeholder="Findings"
                  />
                  <textarea
                    value={impression}
                    onChange={(event) => setImpression(event.target.value)}
                    className="min-h-20 rounded-md border border-slate-300 px-3 py-2"
                    placeholder="Impression"
                  />
                  <textarea
                    value={recommendation}
                    onChange={(event) => setRecommendation(event.target.value)}
                    className="min-h-20 rounded-md border border-slate-300 px-3 py-2"
                    placeholder="Recommendation"
                  />
                </>
              ) : null}
              <div className="flex gap-2">
                {actionAvailability.canEnterResult ? (
                  <button
                    disabled={resultMutation.isPending}
                    className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                  >
                    Enter Result
                  </button>
                ) : null}
                {actionAvailability.canApproveResult ? (
                  <button
                    type="button"
                    onClick={() => approveMutation.mutate()}
                    disabled={!createdResultId || approveMutation.isPending}
                    className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium disabled:opacity-60"
                  >
                    Approve Result
                  </button>
                ) : null}
              </div>
            </div>
          </form>
        ) : null}
      </section>
    </main>
  );
}
