import { Button, Dialog } from '../../../components/shared';

interface ResultVerificationConfirmationDialogProps {
  readonly loading?: boolean;
  readonly open: boolean;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

export function ResultVerificationConfirmationDialog({
  loading = false,
  onCancel,
  onConfirm,
  open,
}: ResultVerificationConfirmationDialogProps) {
  return (
    <Dialog
      open={open}
      title="Verify lab result"
      description="Confirm that the submitted laboratory result has been reviewed and is ready for verification."
      onClose={onCancel}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
            Review Again
          </Button>
          <Button type="button" loading={loading} onClick={onConfirm}>
            Confirm Verification
          </Button>
        </div>
      }
    >
      <p className="text-sm text-gray-600">
        Verified results become clinically locked by the backend workflow. This action uses the
        current result version for optimistic locking.
      </p>
    </Dialog>
  );
}
