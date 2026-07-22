import { Button } from '../../../components/shared';

interface ResultEntryActionsProps {
  readonly loading?: boolean;
  readonly onCancel: () => void;
}

export function ResultEntryActions({ loading = false, onCancel }: ResultEntryActionsProps) {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
        Cancel
      </Button>
      <Button type="submit" loading={loading}>
        Submit Result
      </Button>
    </div>
  );
}
