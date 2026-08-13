import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { radiologyApi } from '../api/radiologyApi';
import { RADIOLOGY_ROUTES } from '../constants';

const emptyForm = {
  serviceName: '',
  shortName: '',
  categoryId: '',
  clinicalDescription: '',
  preparationInstructions: '',
  estimatedDurationMinutes: '',
  turnaroundTimeMinutes: '',
  requiresContrast: false,
  requiresFasting: false,
  requiresConsent: false,
  genderRestriction: '',
  minAgeYears: '',
  maxAgeYears: '',
  defaultPriority: 'ROUTINE',
  defaultNotes: '',
  displayOrder: '0',
};

export default function RadiologyServiceFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);

  const categoriesQuery = useQuery({
    queryKey: ['radiology-service-categories', 'active'],
    queryFn: () =>
      radiologyApi.searchServiceCategories({
        page: 0,
        size: 100,
        active: true,
        sortBy: 'name',
        sortDirection: 'asc',
      }),
  });

  const serviceQuery = useQuery({
    queryKey: ['radiology-service', id],
    queryFn: () => radiologyApi.getService(id ?? ''),
    enabled: isEdit,
  });

  useEffect(() => {
    if (!serviceQuery.data) return;
    const service = serviceQuery.data;
    setForm({
      serviceName: service.serviceName,
      shortName: service.shortName ?? '',
      categoryId: service.categoryId,
      clinicalDescription: service.clinicalDescription ?? '',
      preparationInstructions: service.preparationInstructions ?? '',
      estimatedDurationMinutes: service.estimatedDurationMinutes?.toString() ?? '',
      turnaroundTimeMinutes: service.turnaroundTimeMinutes?.toString() ?? '',
      requiresContrast: service.requiresContrast,
      requiresFasting: service.requiresFasting,
      requiresConsent: service.requiresConsent,
      genderRestriction: service.genderRestriction ?? '',
      minAgeYears: service.minAgeYears?.toString() ?? '',
      maxAgeYears: service.maxAgeYears?.toString() ?? '',
      defaultPriority: service.defaultPriority,
      defaultNotes: service.defaultNotes ?? '',
      displayOrder: service.displayOrder.toString(),
    });
  }, [serviceQuery.data]);

  const toPayload = () => ({
    serviceName: form.serviceName,
    shortName: form.shortName || undefined,
    categoryId: form.categoryId,
    clinicalDescription: form.clinicalDescription || undefined,
    preparationInstructions: form.preparationInstructions || undefined,
    estimatedDurationMinutes: form.estimatedDurationMinutes
      ? Number(form.estimatedDurationMinutes)
      : undefined,
    turnaroundTimeMinutes: form.turnaroundTimeMinutes
      ? Number(form.turnaroundTimeMinutes)
      : undefined,
    requiresContrast: form.requiresContrast,
    requiresFasting: form.requiresFasting,
    requiresConsent: form.requiresConsent,
    genderRestriction: form.genderRestriction || undefined,
    minAgeYears: form.minAgeYears ? Number(form.minAgeYears) : undefined,
    maxAgeYears: form.maxAgeYears ? Number(form.maxAgeYears) : undefined,
    defaultPriority: form.defaultPriority,
    defaultNotes: form.defaultNotes || undefined,
    displayOrder: Number(form.displayOrder || 0),
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      if (isEdit) {
        return radiologyApi.updateService(serviceQuery.data?.id ?? id ?? '', {
          ...toPayload(),
          expectedVersion: serviceQuery.data?.version ?? 0,
        });
      }
      return radiologyApi.createService(toPayload());
    },
    onSuccess: (service) => {
      queryClient.invalidateQueries({ queryKey: ['radiology-services'] });
      queryClient.invalidateQueries({ queryKey: ['radiology-service', service.id] });
      queryClient.invalidateQueries({ queryKey: ['radiology-service', service.serviceNumber] });
      navigate(RADIOLOGY_ROUTES.SERVICE_DETAILS(service.serviceNumber));
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    saveMutation.mutate();
  };

  if (serviceQuery.isLoading) {
    return <main className="p-6 text-slate-600">Loading radiology service...</main>;
  }

  return (
    <main className="space-y-6 p-6">
      <header>
        <nav className="text-sm text-slate-500">
          <Link to={RADIOLOGY_ROUTES.DASHBOARD} className="text-blue-600 hover:underline">
            Radiology
          </Link>{' '}
          /{' '}
          <Link to={RADIOLOGY_ROUTES.SERVICES} className="text-blue-600 hover:underline">
            Services
          </Link>{' '}
          / {isEdit ? 'Edit' : 'New'}
        </nav>
        <h1 className="text-2xl font-semibold text-slate-900">
          {isEdit ? 'Edit Radiology Service' : 'Create Radiology Service'}
        </h1>
        <p className="text-sm text-slate-600">
          Maintain clinical service details without billing or pricing configuration.
        </p>
      </header>

      <form
        onSubmit={submit}
        className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2"
      >
        <label className="space-y-1">
          <span className="text-sm font-medium">Service Name *</span>
          <input
            value={form.serviceName}
            onChange={(event) => setForm({ ...form, serviceName: event.target.value })}
            required
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm font-medium">Short Name</span>
          <input
            value={form.shortName}
            onChange={(event) => setForm({ ...form, shortName: event.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm font-medium">Category *</span>
          <select
            value={form.categoryId}
            onChange={(event) => setForm({ ...form, categoryId: event.target.value })}
            required
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          >
            <option value="">Select category</option>
            {categoriesQuery.data?.content.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-sm font-medium">Default Priority</span>
          <select
            value={form.defaultPriority}
            onChange={(event) => setForm({ ...form, defaultPriority: event.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          >
            <option value="ROUTINE">Routine</option>
            <option value="URGENT">Urgent</option>
            <option value="STAT">Stat</option>
          </select>
        </label>
        <label className="space-y-1 md:col-span-2">
          <span className="text-sm font-medium">Clinical Description</span>
          <textarea
            value={form.clinicalDescription}
            onChange={(event) => setForm({ ...form, clinicalDescription: event.target.value })}
            className="min-h-24 w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="space-y-1 md:col-span-2">
          <span className="text-sm font-medium">Preparation Instructions</span>
          <textarea
            value={form.preparationInstructions}
            onChange={(event) => setForm({ ...form, preparationInstructions: event.target.value })}
            className="min-h-20 w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm font-medium">Estimated Duration (minutes)</span>
          <input
            type="number"
            min="1"
            value={form.estimatedDurationMinutes}
            onChange={(event) => setForm({ ...form, estimatedDurationMinutes: event.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm font-medium">Turnaround Time (minutes)</span>
          <input
            type="number"
            min="1"
            value={form.turnaroundTimeMinutes}
            onChange={(event) => setForm({ ...form, turnaroundTimeMinutes: event.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm font-medium">Gender Restriction</span>
          <select
            value={form.genderRestriction}
            onChange={(event) => setForm({ ...form, genderRestriction: event.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          >
            <option value="">Any</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-sm font-medium">Display Order</span>
          <input
            type="number"
            min="0"
            value={form.displayOrder}
            onChange={(event) => setForm({ ...form, displayOrder: event.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm font-medium">Minimum Age</span>
          <input
            type="number"
            min="0"
            value={form.minAgeYears}
            onChange={(event) => setForm({ ...form, minAgeYears: event.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm font-medium">Maximum Age</span>
          <input
            type="number"
            min="0"
            value={form.maxAgeYears}
            onChange={(event) => setForm({ ...form, maxAgeYears: event.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
        <div className="flex flex-wrap gap-4 md:col-span-2">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.requiresContrast}
              onChange={(event) => setForm({ ...form, requiresContrast: event.target.checked })}
            />{' '}
            Requires contrast
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.requiresFasting}
              onChange={(event) => setForm({ ...form, requiresFasting: event.target.checked })}
            />{' '}
            Requires fasting
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.requiresConsent}
              onChange={(event) => setForm({ ...form, requiresConsent: event.target.checked })}
            />{' '}
            Requires consent
          </label>
        </div>
        <label className="space-y-1 md:col-span-2">
          <span className="text-sm font-medium">Default Notes</span>
          <textarea
            value={form.defaultNotes}
            onChange={(event) => setForm({ ...form, defaultNotes: event.target.value })}
            className="min-h-20 w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
        {saveMutation.error ? (
          <p className="text-sm text-red-600 md:col-span-2">
            Unable to save radiology service. Check required fields and duplicate service name.
          </p>
        ) : null}
        <div className="flex gap-2 md:col-span-2">
          <button
            disabled={saveMutation.isPending}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {saveMutation.isPending ? 'Saving...' : 'Save Service'}
          </button>
          <Link
            to={RADIOLOGY_ROUTES.SERVICES}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm"
          >
            Cancel
          </Link>
        </div>
      </form>
    </main>
  );
}
