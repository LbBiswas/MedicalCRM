import { Card, CardBody, CardHeader } from '../../../components/shared';
import type { LabOrderItemResponseDto } from '../types';
import { formatLabDateTime } from '../utils';

interface ResultEntryOrderSummaryCardProps {
  readonly item: LabOrderItemResponseDto;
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

export function ResultEntryOrderSummaryCard({ item }: ResultEntryOrderSummaryCardProps) {
  return (
    <Card shadow>
      <CardHeader>
        <h2 className="text-lg font-semibold text-gray-900">Order Summary</h2>
      </CardHeader>
      <CardBody>
        <dl className="grid gap-4 md:grid-cols-2">
          <Definition label="Lab Order ID" value={item.labOrderId} />
          <Definition label="Created At" value={formatLabDateTime(item.createdAt)} />
        </dl>
      </CardBody>
    </Card>
  );
}
