import { Button } from '../../../components/shared';

interface ResultVerificationHeaderProps {
  readonly onBack: () => void;
}

export function ResultVerificationHeader({ onBack }: ResultVerificationHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Verify Lab Result</h1>
        <p className="text-sm text-gray-500">
          Review submitted laboratory result values before clinical verification.
        </p>
      </div>
      <Button type="button" variant="secondary" onClick={onBack}>
        Back
      </Button>
    </div>
  );
}
