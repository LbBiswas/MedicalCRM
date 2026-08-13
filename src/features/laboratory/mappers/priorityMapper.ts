import { LAB_PRIORITY } from '../constants';
import type { LabPriority, StatusDisplayViewModel } from '../types';

const priorityLabels: Record<LabPriority, string> = {
  [LAB_PRIORITY.ROUTINE]: 'Routine',
  [LAB_PRIORITY.URGENT]: 'Urgent',
  [LAB_PRIORITY.STAT]: 'STAT',
};

export const mapLabPriority = (priority: LabPriority): StatusDisplayViewModel => ({
  label: priorityLabels[priority],
  variant:
    priority === LAB_PRIORITY.STAT
      ? 'danger'
      : priority === LAB_PRIORITY.URGENT
        ? 'warning'
        : 'default',
});
