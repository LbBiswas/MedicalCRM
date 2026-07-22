import type { LabOrderResponseDto } from '../types';
import type { LabOrderItemResponseDto } from '../types';
import { LabOrderItemsTable } from './LabOrderItemsTable';
import { LabOrderSummary } from './LabOrderSummary';

interface LabOrderDetailsCardProps {
  readonly labOrder: LabOrderResponseDto;
  readonly canUpdateItemStatus: boolean;
  readonly itemMutationLoading?: boolean;
  readonly itemTableError?: string;
  readonly onRetryItems?: () => void;
  readonly onUpdateItemStatus: (item: LabOrderItemResponseDto) => void;
  readonly onViewItem: (item: LabOrderItemResponseDto) => void;
}

export function LabOrderDetailsCard({
  canUpdateItemStatus,
  itemMutationLoading = false,
  itemTableError,
  labOrder,
  onRetryItems,
  onUpdateItemStatus,
  onViewItem,
}: LabOrderDetailsCardProps) {
  return (
    <div className="space-y-6">
      <LabOrderSummary labOrder={labOrder} />
      <section className="space-y-3" aria-labelledby="lab-order-items-heading">
        <h2 id="lab-order-items-heading" className="text-lg font-semibold text-gray-900">
          Ordered Tests
        </h2>
        <LabOrderItemsTable
          items={labOrder.items}
          canUpdateStatus={canUpdateItemStatus}
          mutationLoading={itemMutationLoading}
          error={itemTableError}
          onRetry={onRetryItems}
          onUpdateStatus={onUpdateItemStatus}
          onView={onViewItem}
        />
      </section>
    </div>
  );
}
