import { Card, CardBody, CardHeader } from '../../../components/shared';
import type { LabOrderItemResponseDto } from '../types';
import { formatCurrency, formatLabDateTime } from '../utils';
import { LabOrderItemStatusBadge } from './LabOrderItemStatusBadge';
import { LabTestCategoryChip } from './LabTestCategoryChip';

interface ResultVerificationTestInformationCardProps {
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

export function ResultVerificationTestInformationCard({
  item,
}: ResultVerificationTestInformationCardProps) {
  return (
    <Card shadow>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{item.testNameSnapshot}</h2>
            <p className="text-sm text-gray-500">
              Laboratory test snapshot captured on the order item.
            </p>
          </div>
          <LabOrderItemStatusBadge status={item.status} />
        </div>
      </CardHeader>
      <CardBody>
        <dl className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Definition label="Item Number" value={item.lineNumber} />
          <Definition label="Test Code" value={item.testCodeSnapshot} />
          <Definition
            label="Category"
            value={<LabTestCategoryChip category={item.categorySnapshot} />}
          />
          <Definition label="Price Snapshot" value={formatCurrency(item.priceSnapshot)} />
          <Definition label="Sample Required" value={item.sampleRequired ? 'Yes' : 'No'} />
          <Definition
            label="Sample Collected At"
            value={formatLabDateTime(item.sampleCollectedAt)}
          />
          <Definition label="Sample Received At" value={formatLabDateTime(item.sampleReceivedAt)} />
          <Definition label="Completed At" value={formatLabDateTime(item.completedAt)} />
        </dl>
      </CardBody>
    </Card>
  );
}
