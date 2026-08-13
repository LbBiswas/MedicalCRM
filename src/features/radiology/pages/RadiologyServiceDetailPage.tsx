import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { radiologyApi } from '../api/radiologyApi';
import { RadiologyBillingMappingPanel } from '../components/RadiologyBillingMappingPanel';
import { RADIOLOGY_ROUTES } from '../constants';

function Field({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm text-slate-900">{value || 'Not specified'}</dd>
    </div>
  );
}

export default function RadiologyServiceDetailPage() {
  const { id } = useParams();
  const query = useQuery({
    queryKey: ['radiology-service', id],
    queryFn: () => radiologyApi.getService(id ?? ''),
    enabled: Boolean(id),
  });

  if (query.isLoading)
    return <main className="p-6 text-slate-600">Loading radiology service...</main>;
  if (query.error || !query.data)
    return <main className="p-6 text-red-600">Unable to load radiology service.</main>;

  const service = query.data;

  return (
    <main className="space-y-6 p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <nav className="text-sm text-slate-500">
            <Link to={RADIOLOGY_ROUTES.DASHBOARD} className="text-blue-600 hover:underline">
              Radiology
            </Link>{' '}
            /{' '}
            <Link to={RADIOLOGY_ROUTES.SERVICES} className="text-blue-600 hover:underline">
              Services
            </Link>{' '}
            / {service.serviceNumber}
          </nav>
          <h1 className="text-2xl font-semibold text-slate-900">{service.serviceName}</h1>
          <p className="text-sm text-slate-600">{service.serviceNumber}</p>
        </div>
        <Link
          to={`/radiology/services/${service.serviceNumber}/edit`}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Edit Service
        </Link>
      </header>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Clinical Profile</h2>
        <dl className="mt-4 grid gap-4 md:grid-cols-3">
          <Field label="Category" value={service.category?.name} />
          <Field label="Short Name" value={service.shortName} />
          <Field label="Status" value={service.status} />
          <Field label="Default Priority" value={service.defaultPriority} />
          <Field
            label="Estimated Duration"
            value={
              service.estimatedDurationMinutes
                ? `${service.estimatedDurationMinutes} minutes`
                : null
            }
          />
          <Field
            label="Turnaround Time"
            value={
              service.turnaroundTimeMinutes ? `${service.turnaroundTimeMinutes} minutes` : null
            }
          />
          <Field label="Gender Restriction" value={service.genderRestriction || 'Any'} />
          <Field
            label="Age Range"
            value={
              service.minAgeYears || service.maxAgeYears
                ? `${service.minAgeYears ?? 0} - ${service.maxAgeYears ?? 'Any'}`
                : 'Any'
            }
          />
          <Field label="Display Order" value={service.displayOrder} />
        </dl>
      </section>

      <RadiologyBillingMappingPanel serviceNumber={service.serviceNumber} />

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold uppercase text-slate-500">Requirements</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            <li>Contrast: {service.requiresContrast ? 'Required' : 'Not required'}</li>
            <li>Fasting: {service.requiresFasting ? 'Required' : 'Not required'}</li>
            <li>Consent: {service.requiresConsent ? 'Required' : 'Not required'}</li>
          </ul>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm md:col-span-2">
          <h2 className="text-sm font-semibold uppercase text-slate-500">Instructions</h2>
          <p className="mt-3 text-sm text-slate-700">
            {service.preparationInstructions || 'No preparation instructions recorded.'}
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold uppercase text-slate-500">Description</h2>
        <p className="mt-3 text-sm text-slate-700">
          {service.clinicalDescription || 'No clinical description recorded.'}
        </p>
      </section>
    </main>
  );
}
