import { Card, CardBody, CardHeader, EmptyState } from '../../../components/shared';
import type { LabOrderItemResponseDto } from '../types';
import { formatLabDateTime } from '../utils';

interface LabOrderItemTimelineProps {
  readonly item: LabOrderItemResponseDto;
}

interface TimelinePoint {
  readonly label: string;
  readonly value: string | null;
}

export function LabOrderItemTimeline({ item }: LabOrderItemTimelineProps) {
  const points: readonly TimelinePoint[] = [
    { label: 'Created', value: item.createdAt },
    { label: 'Sample Collected', value: item.sampleCollectedAt },
    { label: 'Sample Received', value: item.sampleReceivedAt },
    { label: 'Testing Started', value: item.testingStartedAt },
    { label: 'Completed', value: item.completedAt },
    { label: 'Cancelled', value: item.cancelledAt },
    { label: 'Last Updated', value: item.updatedAt },
  ];
  const visiblePoints = points.filter((point) => point.value);

  return (
    <Card shadow>
      <CardHeader>
        <h3 className="text-base font-semibold text-gray-900">Timeline</h3>
      </CardHeader>
      <CardBody>
        {visiblePoints.length === 0 ? (
          <EmptyState
            title="No timeline timestamps"
            description="No lifecycle timestamps are available for this item."
          />
        ) : (
          <ol className="space-y-3" aria-label="Order item lifecycle timestamps">
            {visiblePoints.map((point) => (
              <li
                key={point.label}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3 last:border-b-0"
              >
                <span className="text-sm font-medium text-gray-700">{point.label}</span>
                <time className="text-sm text-gray-900">{formatLabDateTime(point.value)}</time>
              </li>
            ))}
          </ol>
        )}
      </CardBody>
    </Card>
  );
}
