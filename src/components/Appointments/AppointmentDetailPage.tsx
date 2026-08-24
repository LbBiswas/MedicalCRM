import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Calendar, CheckCircle2, Clock, Loader2, Stethoscope, User } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getAppointmentByNumber, updateAppointment } from '../../services/api';
import type { AppointmentStatus } from '../../types/api';

const formatDate = (value?: string) => {
  if (!value) return 'Not recorded';
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const formatStatus = (value?: string) => (value ? value.replace(/_/g, ' ') : 'Not recorded');

export default function AppointmentDetailPage() {
  const { appointmentNumber } = useParams<{ appointmentNumber: string }>();
  const queryClient = useQueryClient();

  const appointmentQuery = useQuery({
    queryKey: ['appointments', 'detailByNumber', appointmentNumber],
    queryFn: () => getAppointmentByNumber(appointmentNumber ?? ''),
    enabled: Boolean(appointmentNumber),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      updateAppointment(id, { status }),
    onSuccess: async (updatedAppointment) => {
      toast.success(
        updatedAppointment.status === 'checked_in'
          ? 'Patient checked in successfully'
          : 'Appointment confirmed successfully'
      );
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['appointments', 'detailByNumber', appointmentNumber],
        }),
        queryClient.invalidateQueries({ queryKey: ['appointments'] }),
      ]);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Unable to update appointment status');
    },
  });

  if (appointmentQuery.isLoading) {
    return (
      <div className="p-6">
        <div className="text-sm text-gray-600">Loading appointment...</div>
      </div>
    );
  }

  if (appointmentQuery.isError || !appointmentQuery.data) {
    return (
      <div className="p-6">
        <Link
          to="/appointments"
          className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to appointments
        </Link>
        <div className="mt-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Unable to load appointment.
        </div>
      </div>
    );
  }

  const appointment = appointmentQuery.data;
  const patientName = appointment.patientDTO?.fullName || 'Patient not recorded';
  const doctorName = appointment.doctorDTO?.fullName || 'Doctor not recorded';
  const canConfirmAppointment = appointment.status === 'scheduled';
  const canCheckInPatient = appointment.status === 'confirmed';
  const isStatusUpdating = statusMutation.isPending;
  const statusActionLabel = canCheckInPatient ? 'Check In Patient' : 'Confirm Appointment';
  const nextStatus: AppointmentStatus = canCheckInPatient ? 'checked_in' : 'confirmed';
  const showStatusAction = canConfirmAppointment || canCheckInPatient;

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            to="/appointments"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to appointments
          </Link>
          <h1 className="mt-3 text-2xl font-bold text-gray-900">
            Appointment {appointment.appointmentNumber}
          </h1>
          <p className="text-sm text-gray-600">Consultation source details</p>
        </div>
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <span className="inline-flex w-fit rounded-full bg-blue-50 px-3 py-1 text-sm font-medium capitalize text-blue-700">
            {formatStatus(appointment.status)}
          </span>
          {showStatusAction && (
            <button
              type="button"
              disabled={isStatusUpdating}
              onClick={() => statusMutation.mutate({ id: appointment.id, status: nextStatus })}
              className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
            >
              {isStatusUpdating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              {statusActionLabel}
            </button>
          )}
        </div>
      </div>

      <section className="rounded-md border border-gray-200 bg-white">
        <div className="grid gap-0 md:grid-cols-2">
          <div className="border-b border-gray-200 p-5 md:border-r">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase text-gray-500">
              <User className="h-4 w-4" />
              Patient
            </div>
            <div className="mt-3 text-lg font-semibold text-gray-900">{patientName}</div>
            <div className="text-sm text-gray-600">
              {appointment.patientDTO?.patientId ?? 'Patient number unavailable'}
            </div>
          </div>
          <div className="border-b border-gray-200 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase text-gray-500">
              <Stethoscope className="h-4 w-4" />
              Doctor
            </div>
            <div className="mt-3 text-lg font-semibold text-gray-900">{doctorName}</div>
            <div className="text-sm text-gray-600">
              {appointment.departmentDTO?.name ?? 'Department not recorded'}
            </div>
          </div>
          <div className="border-b border-gray-200 p-5 md:border-b-0 md:border-r">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase text-gray-500">
              <Calendar className="h-4 w-4" />
              Date
            </div>
            <div className="mt-3 text-lg font-semibold text-gray-900">
              {formatDate(appointment.appointmentDate)}
            </div>
          </div>
          <div className="p-5">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase text-gray-500">
              <Clock className="h-4 w-4" />
              Time
            </div>
            <div className="mt-3 text-lg font-semibold text-gray-900">
              {appointment.appointmentTime || 'Not recorded'}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-md border border-gray-200 bg-white p-5">
        <h2 className="text-base font-semibold text-gray-900">Clinical Notes</h2>
        <dl className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <dt className="text-sm font-medium text-gray-500">Chief Complaint</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {appointment.chiefComplaint || appointment.reason || 'Not recorded'}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Notes</dt>
            <dd className="mt-1 text-sm text-gray-900">{appointment.notes || 'Not recorded'}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
