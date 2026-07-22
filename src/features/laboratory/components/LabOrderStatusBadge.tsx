import { Badge } from '../../../components/shared';
import { mapLabOrderStatus } from '../mappers';
import type { LabOrderStatus } from '../types';

interface LabOrderStatusBadgeProps {
  readonly status: LabOrderStatus;
}

export function LabOrderStatusBadge({ status }: LabOrderStatusBadgeProps) {
  const display = mapLabOrderStatus(status);

  return <Badge variant={display.variant}>{display.label}</Badge>;
}
