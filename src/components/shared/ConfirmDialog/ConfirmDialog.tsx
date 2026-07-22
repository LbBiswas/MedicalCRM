import { Button } from '../Button';
import { Dialog } from '../Dialog';
import type { ConfirmDialogProps } from './ConfirmDialog.types';

export function ConfirmDialog({
  cancelText = 'Cancel',
  className,
  confirmText = 'Confirm',
  description,
  loading = false,
  onCancel,
  onConfirm,
  open,
  title,
  'data-testid': dataTestId,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      title={title}
      description={description}
      onClose={onCancel}
      className={className}
      data-testid={dataTestId}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            {cancelText}
          </Button>
          <Button onClick={onConfirm} loading={loading}>
            {confirmText}
          </Button>
        </div>
      }
    />
  );
}
