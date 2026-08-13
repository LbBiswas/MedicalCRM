import { Card, CardBody, CardHeader } from '../../../components/shared';
import type { LabOrderItemResponseDto, LabOrderResponseDto } from '../types';
import { formatLabDateTime } from '../utils';
import { LabOrderPriorityBadge } from './LabOrderPriorityBadge';
import { LabOrderStatusBadge } from './LabOrderStatusBadge';

interface ResultVerificationOrderSummaryCardProps {
  readonly item?: LabOrderItemResponseDto;
  readonly labOrder?: LabOrderResponseDto;
}

const Definition = ({
  label,
  value,
}: {
  readonly label: string;
  readonly value: React.ReactNode;
}) => (
  <div>
    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt>
    <dd className="mt-1 text-sm text-gray-900">{value || '-'}</dd>
  </div>
);

const doctorName = (labOrder?: LabOrderResponseDto) => {
  if (!labOrder?.doctor) return '-';
  return `${labOrder.doctor.firstName} ${labOrder.doctor.lastName}`.trim();
};

export function ResultVerificationOrderSummaryCard({
  item,
  labOrder,
}: ResultVerificationOrderSummaryCardProps) {
  return (
    <Card shadow>
      <CardHeader>
        <h2 className="text-lg font-semibold text-gray-900">Order Summary</h2>
      </CardHeader>
      <CardBody>
        <dl className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Definition label="Order Number" value={labOrder?.orderNumber ?? item?.labOrderId} />
          <Definition
            label="Status"
            value={labOrder ? <LabOrderStatusBadge status={labOrder.status} /> : '-'}
          />
          <Definition
            label="Priority"
            value={labOrder ? <LabOrderPriorityBadge priority={labOrder.priority} /> : '-'}
          />
          <Definition label="Doctor" value={doctorName(labOrder)} />
          <Definition label="Order Date" value={formatLabDateTime(labOrder?.orderDate)} />
          <Definition label="Scheduled At" value={formatLabDateTime(labOrder?.scheduledAt)} />
        </dl>
      </CardBody>
    </Card>
  );
}
