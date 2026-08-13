import { Link } from 'react-router-dom';
import { RADIOLOGY_ROUTES } from '../constants';

export default function RadiologyDashboardPage() {
  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Radiology</h1>
        <p className="text-sm text-slate-600">
          Manage radiology clinical services, orders, imaging workflow, and approved results.
        </p>
      </header>
      <section className="grid gap-4 md:grid-cols-3">
        <Link
          to={RADIOLOGY_ROUTES.SERVICES}
          className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
        >
          <h2 className="font-semibold text-slate-900">Radiology Services</h2>
          <p className="mt-2 text-sm text-slate-600">Govern clinical service master data.</p>
        </Link>
        <Link
          to={RADIOLOGY_ROUTES.CATEGORIES}
          className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
        >
          <h2 className="font-semibold text-slate-900">Service Categories</h2>
          <p className="mt-2 text-sm text-slate-600">
            Configure X-Ray, CT, MRI, ultrasound, and other categories.
          </p>
        </Link>
        <Link
          to={RADIOLOGY_ROUTES.ORDERS}
          className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
        >
          <h2 className="font-semibold text-slate-900">Radiology Orders</h2>
          <p className="mt-2 text-sm text-slate-600">Create and manage radiology orders.</p>
        </Link>
      </section>
    </main>
  );
}
