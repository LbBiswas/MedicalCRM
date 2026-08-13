import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Calendar, FileImage, Plus, Search } from 'lucide-react';
import { radiologyApi } from '../api/radiologyApi';
import { RADIOLOGY_ROUTES, RADIOLOGY_STATUS_LABELS } from '../constants';
import type { RadiologyOrderStatus } from '../types';

export default function RadiologyOrdersPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<RadiologyOrderStatus | ''>('');
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['radiology-orders', search, status],
    queryFn: () =>
      radiologyApi.searchOrders({
        search: search || undefined,
        status: status || undefined,
        page: 0,
        size: 20,
        sortBy: 'orderDate',
        sortDirection: 'desc',
      }),
  });

  return (
    <main className="space-y-6 p-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Radiology</h1>
          <p className="text-sm text-slate-600">
            Manage radiology orders, imaging workflow, and approved results.
          </p>
        </div>
        <Link
          to={RADIOLOGY_ROUTES.ORDER_CREATE}
          className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white"
        >
          <Plus size={16} /> New Radiology Order
        </Link>
      </header>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1fr_220px_auto]">
          <label className="relative">
            <Search className="absolute left-3 top-3 text-slate-400" size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order number, patient, doctor, department"
              className="w-full rounded-md border border-slate-300 py-2 pl-10 pr-3"
            />
          </label>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as RadiologyOrderStatus | '')}
            className="rounded-md border border-slate-300 px-3 py-2"
          >
            <option value="">All statuses</option>
            {Object.entries(RADIOLOGY_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <button
            onClick={() => refetch()}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium"
          >
            Search
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        {isLoading ? <div className="p-6 text-slate-600">Loading radiology orders...</div> : null}
        {error ? <div className="p-6 text-red-600">Unable to load radiology orders.</div> : null}
        {!isLoading && !error && data?.content.length === 0 ? (
          <div className="p-8 text-center text-slate-600">No radiology orders found.</div>
        ) : null}
        {!isLoading && !error && data?.content.length ? (
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.content.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3 font-medium text-blue-700">
                    <FileImage className="mr-2 inline" size={16} />
                    {order.orderNumber}
                  </td>
                  <td className="px-4 py-3">
                    {order.patient
                      ? `${order.patient.patientId} - ${order.patient.firstName} ${order.patient.lastName}`
                      : 'Unknown'}
                  </td>
                  <td className="px-4 py-3">
                    {order.doctor
                      ? `${order.doctor.doctorCode ?? ''} ${order.doctor.firstName} ${order.doctor.lastName}`
                      : 'Not assigned'}
                  </td>
                  <td className="px-4 py-3">
                    <Calendar className="mr-2 inline text-slate-400" size={16} />
                    {new Date(order.orderDate).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                      {RADIOLOGY_STATUS_LABELS[order.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      className="text-blue-600 hover:underline"
                      to={RADIOLOGY_ROUTES.ORDER_DETAILS(order.orderNumber)}
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </section>
    </main>
  );
}
