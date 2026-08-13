import { Eye, RefreshCw } from 'lucide-react';
import { Button } from '../../../components/shared';
import { LAB_ORDER_ITEM_STATUS } from '../constants';
import type { LabOrderItemResponseDto } from '../types';

interface LabOrderItemActionsProps {
  readonly canUpdateStatus: boolean;
  readonly item: LabOrderItemResponseDto;
  readonly mutationLoading?: boolean;
  readonly onUpdateStatus: (item: LabOrderItemResponseDto) => void;
  readonly onView: (item: LabOrderItemResponseDto) => void;
}

export function LabOrderItemActions({
  canUpdateStatus,
  item,
  mutationLoading = false,
  onUpdateStatus,
  onView,
}: LabOrderItemActionsProps) {
  const updateVisible =
    canUpdateStatus &&
    item.status !== LAB_ORDER_ITEM_STATUS.COMPLETED &&
    item.status !== LAB_ORDER_ITEM_STATUS.CANCELLED;

  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        leftIcon={<Eye className="h-4 w-4" aria-hidden="true" />}
        onClick={() => onView(item)}
      >
        View
      </Button>
      {updateVisible && (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={mutationLoading}
          leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
          onClick={() => onUpdateStatus(item)}
        >
          Update Status
        </Button>
      )}
    </div>
  );
}
