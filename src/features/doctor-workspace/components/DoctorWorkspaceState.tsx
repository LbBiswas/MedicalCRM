import { Link } from 'react-router-dom';

interface DoctorWorkspaceStateProps {
  readonly title: string;
  readonly message: string;
  readonly actionLabel?: string;
  readonly actionTo?: string;
  readonly onAction?: () => void;
}

export function DoctorWorkspaceState({
  title,
  message,
  actionLabel,
  actionTo,
  onAction,
}: DoctorWorkspaceStateProps) {
  const actionClasses =
    'inline-flex rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700';

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-8 text-center shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm text-gray-600">{message}</p>
      {actionLabel && actionTo && (
        <Link className={`${actionClasses} mt-5`} to={actionTo}>
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && (
        <button className={`${actionClasses} mt-5`} type="button" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

