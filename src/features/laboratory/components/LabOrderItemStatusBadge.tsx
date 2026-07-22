import { Badge } from '../../../components/shared';
import { mapLabOrderItemStatus } from '../mappers';
import type { LabOrderItemStatus } from '../types';

interface LabOrderItemStatusBadgeProps {
  readonly status: LabOrderItemStatus;
}

export function LabOrderItemStatusBadge({ status }: LabOrderItemStatusBadgeProps) {
  const display = mapLabOrderItemStatus(status);

  return <Badge variant={display.variant}>{display.label}</Badge>;
}
