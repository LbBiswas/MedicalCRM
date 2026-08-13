import { Eye, XCircle } from 'lucide-react';
import { Button } from '../../../components/shared';
import { LAB_ORDER_STATUS } from '../constants';
import type { LabOrderResponseDto } from '../types';

interface LabOrderActionsProps {
  readonly labOrder: LabOrderResponseDto;
  readonly canCancel: boolean;
  readonly mutationLoading?: boolean;
  readonly onCancel: (labOrder: LabOrderResponseDto) => void;
  readonly onView: (labOrder: LabOrderResponseDto) => void;
}

export function LabOrderActions({
  canCancel,
  labOrder,
  mutationLoading = false,
  onCancel,
  onView,
}: LabOrderActionsProps) {
  const cancelVisible =
    canCancel &&
    labOrder.status !== LAB_ORDER_STATUS.CANCELLED &&
    labOrder.status !== LAB_ORDER_STATUS.COMPLETED;

  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        leftIcon={<Eye className="h-4 w-4" aria-hidden="true" />}
        onClick={() => onView(labOrder)}
      >
        View
      </Button>
      {cancelVisible && (
        <Button
          type="button"
          size="sm"
          variant="danger"
          disabled={mutationLoading}
          leftIcon={<XCircle className="h-4 w-4" aria-hidden="true" />}
          onClick={() => onCancel(labOrder)}
        >
          Cancel
        </Button>
      )}
    </div>
  );
}
