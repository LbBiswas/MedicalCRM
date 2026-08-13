import { Link } from 'react-router-dom';
import { ClipboardList, TestTube2 } from 'lucide-react';
import { LABORATORY_ROUTES } from '../constants';
import { LABORATORY_PERMISSIONS } from '../permissions';
import { hasPermission } from '../../../utils/permissions';
import { useAuth } from '../../../context/useAuth';

const laboratoryAreas = [
  {
    title: 'Lab Tests',
    description: 'Search and manage laboratory test definitions.',
    to: LABORATORY_ROUTES.LAB_TESTS,
    icon: TestTube2,
    permission: LABORATORY_PERMISSIONS.LAB_TESTS_READ,
  },
  {
    title: 'Lab Orders',
    description: 'Search, review, and create laboratory orders.',
    to: LABORATORY_ROUTES.LAB_ORDERS,
    icon: ClipboardList,
    permission: LABORATORY_PERMISSIONS.LAB_ORDERS_READ,
  },
] as const;

export default function LaboratoryDashboardPage() {
  const { user } = useAuth();
  const visibleAreas = laboratoryAreas.filter((area) => hasPermission(user, area.permission));

  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Laboratory</h1>
        <p className="text-sm text-slate-600">
          Manage laboratory test catalog and laboratory order workflows.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        {visibleAreas.map((area) => {
          const Icon = area.icon;

          return (
            <Link
              key={area.title}
              to={area.to}
              className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-blue-50 text-blue-700">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-semibold text-slate-900">{area.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{area.description}</p>
            </Link>
          );
        })}
      </section>

      {visibleAreas.length === 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">
          You do not have permission to access laboratory work areas.
        </div>
      )}
    </main>
  );
}
