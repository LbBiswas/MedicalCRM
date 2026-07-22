import { Card, CardBody, CardHeader } from '../../../components/shared';
import type { LabOrderResponseDto } from '../types';
import { formatLabDateTime, formatPersonName } from '../utils';
import { LabOrderPriorityBadge } from './LabOrderPriorityBadge';
import { LabOrderStatusBadge } from './LabOrderStatusBadge';

interface LabOrderSummaryProps {
  readonly labOrder: LabOrderResponseDto;
}

const Definition = ({ label, value }: { readonly label: string; readonly value: React.ReactNode }) => (
  <div>
    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt>
    <dd className="mt-1 text-sm text-gray-900">{value || '-'}</dd>
  </div>
);

export function LabOrderSummary({ labOrder }: LabOrderSummaryProps) {
  const patient = labOrder.patient
    ? `${formatPersonName(labOrder.patient.firstName, labOrder.patient.lastName)} (${labOrder.patient.patientId})`
    : '-';
  const doctor = labOrder.doctor ? formatPersonName(labOrder.doctor.firstName, labOrder.doctor.lastName) : '-';

  return (
    <Card shadow>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{labOrder.orderNumber}</h2>
            <p className="text-sm text-gray-500">Laboratory order summary</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <LabOrderPriorityBadge priority={labOrder.priority} />
            <LabOrderStatusBadge status={labOrder.status} />
          </div>
        </div>
      </CardHeader>
      <CardBody>
        <dl className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Definition label="Patient" value={patient} />
          <Definition label="Doctor" value={doctor} />
          <Definition label="Order Date" value={formatLabDateTime(labOrder.orderDate)} />
          <Definition label="Scheduled At" value={formatLabDateTime(labOrder.scheduledAt)} />
          <Definition label="Source Type" value={labOrder.sourceType} />
          <Definition label="Source Reference" value={labOrder.sourceReference} />
          <Definition label="Created At" value={formatLabDateTime(labOrder.createdAt)} />
          <Definition label="Updated At" value={formatLabDateTime(labOrder.updatedAt)} />
        </dl>
        {labOrder.notes && (
          <div className="mt-5 rounded-md bg-gray-50 p-3">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Notes</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-800">{labOrder.notes}</p>
          </div>
        )}
        {labOrder.cancellationReason && (
          <div className="mt-5 rounded-md border border-red-200 bg-red-50 p-3">
            <p className="text-xs font-medium uppercase tracking-wide text-red-700">Cancellation</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-red-800">{labOrder.cancellationReason}</p>
            <p className="mt-1 text-xs text-red-700">Cancelled at {formatLabDateTime(labOrder.cancelledAt)}</p>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
