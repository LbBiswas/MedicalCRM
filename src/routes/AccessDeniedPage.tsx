import { Link } from 'react-router-dom';
import { AppRoute } from './routeConstants';

export function AccessDeniedPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="text-2xl font-semibold text-gray-900">Access denied</h1>
      <p className="max-w-md text-sm text-gray-600">
        You do not have permission to access this area.
      </p>
      <Link
        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white"
        to={AppRoute.Dashboard}
      >
        Go to dashboard
      </Link>
    </div>
  );
}
