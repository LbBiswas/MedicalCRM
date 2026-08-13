import { ClipboardPlus, RefreshCw } from 'lucide-react';
import { Button, Card, CardBody, CardHeader } from '../../../components/shared';
import { LAB_ORDER_ITEM_STATUS } from '../constants';
import type { LabOrderItemResponseDto } from '../types';
import { formatCurrency, formatLabDateTime, isTerminalLabOrderItemStatus } from '../utils';
import { LabTestCategoryChip } from './LabTestCategoryChip';
import { LabOrderItemStatusBadge } from './LabOrderItemStatusBadge';
import { LabOrderItemTimeline } from './LabOrderItemTimeline';

interface LabOrderItemDetailsCardProps {
  readonly canEnterResult: boolean;
  readonly canUpdateStatus: boolean;
  readonly item: LabOrderItemResponseDto;
  readonly mutationLoading?: boolean;
  readonly onEnterResult: (item: LabOrderItemResponseDto) => void;
  readonly onUpdateStatus: (item: LabOrderItemResponseDto) => void;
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

export function LabOrderItemDetailsCard({
  canEnterResult,
  canUpdateStatus,
  item,
  mutationLoading = false,
  onEnterResult,
  onUpdateStatus,
}: LabOrderItemDetailsCardProps) {
  const updateVisible = canUpdateStatus && !isTerminalLabOrderItemStatus(item.status);
  const resultEntryVisible = canEnterResult && item.status === LAB_ORDER_ITEM_STATUS.IN_PROGRESS;

  return (
    <div className="space-y-4">
      <Card shadow>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-gray-900">{item.testNameSnapshot}</h3>
              <p className="text-sm text-gray-500">Lab test snapshot for item {item.lineNumber}</p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <LabOrderItemStatusBadge status={item.status} />
              {resultEntryVisible && (
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  leftIcon={<ClipboardPlus className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => onEnterResult(item)}
                >
                  Enter Result
                </Button>
              )}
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
            <Definition label="Last Updated" value={formatLabDateTime(item.updatedAt)} />
            <Definition label="Created At" value={formatLabDateTime(item.createdAt)} />
          </dl>
          {item.cancellationReason && (
            <div className="mt-5 rounded-md border border-red-200 bg-red-50 p-3">
              <p className="text-xs font-medium uppercase tracking-wide text-red-700">
                Cancellation
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-red-800">
                {item.cancellationReason}
              </p>
            </div>
          )}
        </CardBody>
      </Card>
      <LabOrderItemTimeline item={item} />
    </div>
  );
}
