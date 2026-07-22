import { Badge } from '../../../components/shared';
import { mapLabPriority } from '../mappers';
import type { LabPriority } from '../types';

interface LabOrderPriorityBadgeProps {
  readonly priority: LabPriority;
}

export function LabOrderPriorityBadge({ priority }: LabOrderPriorityBadgeProps) {
  const display = mapLabPriority(priority);

  return <Badge variant={display.variant}>{display.label}</Badge>;
}
