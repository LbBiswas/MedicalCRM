import { normalizeStatus } from '../utils';

interface DoctorStatusBadgeProps {
  readonly status?: string | null;
}

export function DoctorStatusBadge({ status }: DoctorStatusBadgeProps) {
  const normalized = status?.toLowerCase() ?? '';
  const tone =
    normalized === 'checked_in'
      ? 'bg-emerald-100 text-emerald-700'
      : normalized === 'completed'
        ? 'bg-gray-100 text-gray-700'
        : normalized === 'cancelled'
          ? 'bg-red-100 text-red-700'
          : 'bg-blue-100 text-blue-700';

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}>
      {normalizeStatus(status)}
    </span>
  );
}

