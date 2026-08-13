import { displayValue } from '../utils/identifiers';

interface LabelValueProps {
  readonly label: string;
  readonly value: unknown;
}

export function LabelValue({ label, value }: LabelValueProps) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium uppercase text-gray-500">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-gray-900">{displayValue(value)}</dd>
    </div>
  );
}
