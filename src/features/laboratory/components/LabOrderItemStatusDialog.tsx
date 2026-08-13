import { useEffect, useState } from 'react';
import { Button, Dialog, Select } from '../../../components/shared';
import { LAB_ORDER_ITEM_STATUS } from '../constants';
import type {
  LabOrderItemResponseDto,
  LabOrderItemStatus,
  UpdateLabOrderItemStatusDto,
} from '../types';
import { updateLabOrderItemStatusSchema } from '../validation';

interface LabOrderItemStatusDialogProps {
  readonly errorMessage?: string;
  readonly item: LabOrderItemResponseDto | null;
  readonly loading?: boolean;
  readonly onCancel: () => void;
  readonly onConfirm: (payload: UpdateLabOrderItemStatusDto) => void;
}

const statusOptions = Object.values(LAB_ORDER_ITEM_STATUS).map((status) => ({
  label: status.replaceAll('_', ' '),
  value: status,
}));

export function LabOrderItemStatusDialog({
  errorMessage,
  item,
  loading = false,
  onCancel,
  onConfirm,
}: LabOrderItemStatusDialogProps) {
  const [status, setStatus] = useState<LabOrderItemStatus>(LAB_ORDER_ITEM_STATUS.ORDERED);
  const [validationError, setValidationError] = useState<string | undefined>();

  useEffect(() => {
    if (item) {
      setStatus(item.status);
      setValidationError(undefined);
    }
  }, [item]);

  const confirm = () => {
    if (!item) return;
    const parsed = updateLabOrderItemStatusSchema.safeParse({
      status,
      expectedVersion: item.version,
    });

    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? 'Select a valid lifecycle status.');
      return;
    }

    setValidationError(undefined);
    onConfirm(parsed.data);
  };

  return (
    <Dialog
      open={Boolean(item)}
      title="Update item status"
      description={item ? `Update lifecycle status for ${item.testNameSnapshot}.` : undefined}
      onClose={onCancel}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button type="button" loading={loading} onClick={confirm}>
            Update Status
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        {(errorMessage || validationError) && (
          <div
            className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {validationError ?? errorMessage}
          </div>
        )}
        <Select
          label="Lifecycle Status"
          options={statusOptions}
          value={status}
          onChange={(event) => setStatus(event.target.value as LabOrderItemStatus)}
          disabled={loading}
          required
        />
      </div>
    </Dialog>
  );
}
