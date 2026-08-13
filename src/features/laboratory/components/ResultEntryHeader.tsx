import { Button } from '../../../components/shared';

interface ResultEntryHeaderProps {
  readonly onBack: () => void;
}

export function ResultEntryHeader({ onBack }: ResultEntryHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Enter Lab Result</h1>
        <p className="text-sm text-gray-500">
          Submit laboratory result values for the selected order item.
        </p>
      </div>
      <Button type="button" variant="secondary" onClick={onBack}>
        Back
      </Button>
    </div>
  );
}
