import { FormEvent, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { PatientSearchDialog } from '../../billing/components';
import { getCurrentHospitalId } from '../../../utils/hospitalManager';
import type { DepartmentDto, DoctorDto, PatientDto } from '../../../types/api';
import { radiologyApi } from '../api/radiologyApi';
import { RadiologyServiceChargePreview } from '../components/RadiologyServiceChargePreview';
import { RADIOLOGY_ROUTES } from '../constants';

export default function RadiologyOrderCreatePage() {
  const navigate = useNavigate();
  const hospitalId = getCurrentHospitalId() ?? '';
  const [selectedPatient, setSelectedPatient] = useState<PatientDto | null>(null);
  const [patientDialogOpen, setPatientDialogOpen] = useState(false);
  const [doctorId, setDoctorId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [radiologyServiceId, setRadiologyServiceId] = useState('');
  const [priority, setPriority] = useState<'ROUTINE' | 'URGENT' | 'STAT'>('ROUTINE');
  const [scheduledAt, setScheduledAt] = useState('');
  const [notes, setNotes] = useState('');

  const departmentsQuery = useQuery({
    queryKey: ['radiology-departments'],
    queryFn: radiologyApi.searchDepartments,
  });
  const doctorsQuery = useQuery({
    queryKey: ['radiology-doctors', hospitalId, departmentId],
    queryFn: () => radiologyApi.searchDoctors(hospitalId, departmentId),
    enabled: Boolean(hospitalId && departmentId),
  });
  const servicesQuery = useQuery({
    queryKey: ['radiology-services', 'order-create'],
    queryFn: () =>
      radiologyApi.searchServices({
        page: 0,
        size: 100,
        active: true,
        status: 'ACTIVE',
        sortBy: 'displayOrder',
        sortDirection: 'asc',
      }),
  });
  const createMutation = useMutation({
    mutationFn: radiologyApi.createOrder,
    onSuccess: (order) => navigate(RADIOLOGY_ROUTES.ORDER_DETAILS(order.orderNumber)),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedPatient) return;
    createMutation.mutate({
      patientId: selectedPatient.id,
      doctorId: doctorId || undefined,
      departmentId: departmentId || undefined,
      priority,
      scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
      notes: notes || undefined,
      items: [{ radiologyServiceId, lineNumber: 1 }],
    });
  };

  const departments = departmentsQuery.data?.content ?? [];
  const doctors = doctorsQuery.data?.content ?? [];
  const services = servicesQuery.data?.content ?? [];
  const selectedService = services.find((service) => service.id === radiologyServiceId);
  const departmentLabel = (department: DepartmentDto) =>
    `${department.code ?? department.deptCode} - ${department.name}`;
  const doctorLabel = (doctor: DoctorDto) =>
    `${doctor.doctorCode ? `${doctor.doctorCode} - ` : ''}${doctor.fullName || `${doctor.firstName} ${doctor.lastName}`.trim()}`;

  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Create Radiology Order</h1>
        <p className="text-sm text-slate-600">
          Create a clinical radiology order. Financial charge creation is not part of this screen.
        </p>
      </header>

      <form
        onSubmit={submit}
        className="grid gap-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2"
      >
        <section className="space-y-2 md:col-span-2">
          <span className="text-sm font-medium">Patient *</span>
          <div className="flex flex-col gap-3 rounded-md border border-slate-300 p-3 sm:flex-row sm:items-center sm:justify-between">
            {selectedPatient ? (
              <div>
                <p className="font-medium text-slate-900">
                  {selectedPatient.patientId} - {selectedPatient.firstName}{' '}
                  {selectedPatient.lastName}
                </p>
                <p className="text-sm text-slate-600">
                  {selectedPatient.phone || 'Phone not recorded'}
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-600">Search by patient number, name, or phone.</p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPatientDialogOpen(true)}
                className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Select Patient
              </button>
              {selectedPatient ? (
                <button
                  type="button"
                  onClick={() => setSelectedPatient(null)}
                  className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  Clear
                </button>
              ) : null}
            </div>
          </div>
        </section>
        <label className="space-y-1">
          <span className="text-sm font-medium">Department</span>
          <select
            value={departmentId}
            onChange={(event) => {
              setDepartmentId(event.target.value);
              setDoctorId('');
            }}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          >
            <option value="">Select department</option>
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {departmentLabel(department)}
              </option>
            ))}
          </select>
          {departmentsQuery.isError ? (
            <span className="text-xs text-red-600">Unable to load departments.</span>
          ) : null}
        </label>
        <label className="space-y-1">
          <span className="text-sm font-medium">Doctor</span>
          <select
            value={doctorId}
            onChange={(event) => setDoctorId(event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          >
            <option value="">{departmentId ? 'Select doctor' : 'Select department first'}</option>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctorLabel(doctor)}
              </option>
            ))}
          </select>
          {doctorsQuery.isError ? (
            <span className="text-xs text-red-600">Unable to load doctors.</span>
          ) : null}
        </label>
        <label className="space-y-1">
          <span className="text-sm font-medium">Radiology Service *</span>
          <select
            value={radiologyServiceId}
            onChange={(event) => setRadiologyServiceId(event.target.value)}
            required
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          >
            <option value="">Select radiology service</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.serviceNumber} - {service.serviceName}
                {service.category ? ` (${service.category.name})` : ''}
              </option>
            ))}
          </select>
          {servicesQuery.isError ? (
            <span className="text-xs text-red-600">Unable to load radiology services.</span>
          ) : null}
        </label>
        {selectedService ? (
          <section className="rounded-md border border-blue-100 bg-blue-50 p-3 text-sm md:col-span-2">
            <h2 className="font-medium text-blue-900">
              {selectedService.serviceNumber} - {selectedService.serviceName}
            </h2>
            <dl className="mt-2 grid gap-2 text-blue-900 md:grid-cols-3">
              <div>
                <dt className="text-blue-700">Category</dt>
                <dd>{selectedService.category?.name ?? 'Uncategorized'}</dd>
              </div>
              <div>
                <dt className="text-blue-700">Duration</dt>
                <dd>
                  {selectedService.estimatedDurationMinutes
                    ? `${selectedService.estimatedDurationMinutes} min`
                    : 'Not specified'}
                </dd>
              </div>
              <div>
                <dt className="text-blue-700">Preparation</dt>
                <dd>{selectedService.preparationInstructions || 'No preparation recorded'}</dd>
              </div>
            </dl>
            {selectedService.clinicalDescription ? (
              <p className="mt-2 text-blue-800">{selectedService.clinicalDescription}</p>
            ) : null}
            <div className="mt-3">
              <RadiologyServiceChargePreview serviceNumber={selectedService.serviceNumber} />
            </div>
          </section>
        ) : null}
        <label className="space-y-1">
          <span className="text-sm font-medium">Priority</span>
          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value as 'ROUTINE' | 'URGENT' | 'STAT')}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          >
            <option value="ROUTINE">Routine</option>
            <option value="URGENT">Urgent</option>
            <option value="STAT">STAT</option>
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-sm font-medium">Scheduled At</span>
          <input
            type="datetime-local"
            value={scheduledAt}
            onChange={(event) => setScheduledAt(event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="space-y-1 md:col-span-2">
          <span className="text-sm font-medium">Notes</span>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className="min-h-24 w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
        {!selectedPatient ? (
          <div className="md:col-span-2 text-sm text-red-600">
            Select a patient before creating the order.
          </div>
        ) : null}
        {createMutation.error ? (
          <div className="md:col-span-2 text-sm text-red-600">
            Unable to create radiology order.
          </div>
        ) : null}
        <div className="flex gap-3 md:col-span-2">
          <button
            disabled={createMutation.isPending || !selectedPatient}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            Create Order
          </button>
          <button
            type="button"
            onClick={() => navigate(RADIOLOGY_ROUTES.ORDERS)}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium"
          >
            Cancel
          </button>
        </div>
      </form>
      <PatientSearchDialog
        hospitalId={hospitalId}
        onClose={() => setPatientDialogOpen(false)}
        onSelect={setSelectedPatient}
        open={patientDialogOpen}
      />
    </main>
  );
}
