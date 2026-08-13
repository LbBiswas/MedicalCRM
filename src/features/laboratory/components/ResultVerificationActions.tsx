import { Button } from '../../../components/shared';

interface ResultVerificationActionsProps {
  readonly loading?: boolean;
  readonly disabled?: boolean;
  readonly onCancel: () => void;
}

export function ResultVerificationActions({
  disabled = false,
  loading = false,
  onCancel,
}: ResultVerificationActionsProps) {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
        Cancel
      </Button>
      <Button type="submit" loading={loading} disabled={disabled}>
        Verify Result
      </Button>
    </div>
  );
}
