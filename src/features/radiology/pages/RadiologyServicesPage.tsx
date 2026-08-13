import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { radiologyApi } from '../api/radiologyApi';
import { RADIOLOGY_ROUTES } from '../constants';

const statusClass = {
  ACTIVE: 'bg-green-50 text-green-700',
  INACTIVE: 'bg-slate-100 text-slate-600',
};

export default function RadiologyServicesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const payload = useMemo(
    () => ({
      page: 0,
      size: 25,
      search: search || undefined,
      status: status || undefined,
      sortBy: 'displayOrder' as const,
      sortDirection: 'asc' as const,
    }),
    [search, status]
  );

  const servicesQuery = useQuery({
    queryKey: ['radiology-services', payload],
    queryFn: () => radiologyApi.searchServices(payload),
  });

  const deactivateMutation = useMutation({
    mutationFn: (input: { id: string; version: number }) =>
      radiologyApi.deactivateService(input.id, input.version),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['radiology-services'] }),
  });
  const reactivateMutation = useMutation({
    mutationFn: (input: { id: string; version: number }) =>
      radiologyApi.reactivateService(input.id, input.version),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['radiology-services'] }),
  });

  return (
    <main className="space-y-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <nav className="text-sm text-slate-500">
            <Link to={RADIOLOGY_ROUTES.DASHBOARD} className="text-blue-600 hover:underline">
              Radiology
            </Link>{' '}
            / Services
          </nav>
          <h1 className="text-2xl font-semibold text-slate-900">Radiology Services</h1>
          <p className="text-sm text-slate-600">Manage clinical radiology service master data.</p>
        </div>
        <Link
          to="/radiology/services/new"
          className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={16} aria-hidden="true" /> New Service
        </Link>
      </header>

      <section className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-[1fr_220px]">
        <label className="space-y-1">
          <span className="text-sm font-medium text-slate-700">Search</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by service number, code, or name"
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm font-medium text-slate-700">Status</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </label>
      </section>

      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        {servicesQuery.isLoading ? (
          <div className="p-6 text-slate-600">Loading radiology services...</div>
        ) : null}
        {servicesQuery.error ? (
          <div className="p-6 text-red-600">Unable to load radiology services.</div>
        ) : null}
        {!servicesQuery.isLoading &&
        !servicesQuery.error &&
        servicesQuery.data?.content.length === 0 ? (
          <div className="p-8 text-center text-slate-600">No radiology services found.</div>
        ) : null}
        {servicesQuery.data?.content.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Clinical Rules</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {servicesQuery.data.content.map((service) => (
                  <tr key={service.id}>
                    <td className="px-4 py-3">
                      <Link
                        to={RADIOLOGY_ROUTES.SERVICE_DETAILS(service.serviceNumber)}
                        className="font-medium text-blue-700 hover:underline"
                      >
                        {service.serviceNumber}
                      </Link>
                      <div className="font-medium text-slate-900">{service.serviceName}</div>
                      {service.shortName ? (
                        <div className="text-xs text-slate-500">{service.shortName}</div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">{service.category?.name ?? 'Unassigned'}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {service.requiresContrast ? 'Contrast' : 'No contrast'} ·{' '}
                      {service.requiresFasting ? 'Fasting' : 'No fasting'} ·{' '}
                      {service.requiresConsent ? 'Consent' : 'No consent'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs ${statusClass[service.status as keyof typeof statusClass] ?? 'bg-slate-100 text-slate-600'}`}
                      >
                        {service.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/radiology/services/${service.serviceNumber}/edit`}
                        className="mr-3 text-blue-600 hover:underline"
                      >
                        Edit
                      </Link>
                      {service.active ? (
                        <button
                          onClick={() =>
                            deactivateMutation.mutate({ id: service.id, version: service.version })
                          }
                          className="text-red-600 hover:underline"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          onClick={() =>
                            reactivateMutation.mutate({ id: service.id, version: service.version })
                          }
                          className="text-green-700 hover:underline"
                        >
                          Reactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </main>
  );
}
