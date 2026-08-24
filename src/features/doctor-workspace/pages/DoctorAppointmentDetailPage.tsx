import { Link, useParams } from 'react-router-dom';
import { Button, Card } from '../../../components/shared';
import { DoctorStatusBadge } from '../components/DoctorStatusBadge';
import { useDoctorAppointment } from '../hooks/useDoctorAppointments';
import { formatDate, formatTime, getDoctorWorkspaceErrorMessage, isCheckedIn } from '../utils';

export default function DoctorAppointmentDetailPage() {
  const { appointmentNumber } = useParams();
  const query = useDoctorAppointment(appointmentNumber);
  const appointment = query.data;

  if (query.isLoading) {
    return <div className="text-sm text-gray-500">Loading appointment...</div>;
  }

  if (query.isError || !appointment) {
    return (
      <Card className="p-6">
        <h1 className="text-lg font-semibold text-gray-900">Appointment unavailable</h1>
        <p className="mt-2 text-sm text-gray-600">
          {getDoctorWorkspaceErrorMessage(query.error, 'This appointment is not available in your Doctor Workspace.')}
        </p>
        <Button className="mt-4" onClick={() => void query.refetch()}>
          Retry
        </Button>
      </Card>
    );
  }

  const eligible = isCheckedIn(appointment.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-blue-700">Doctor Appointment</p>
          <h1 className="text-2xl font-bold text-gray-900">{appointment.appointmentNumber}</h1>
          <p className="text-sm text-gray-500">
            {formatDate(appointment.appointmentDate)} at {formatTime(appointment.appointmentTime)}
          </p>
        </div>
        <DoctorStatusBadge status={appointment.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="font-semibold text-gray-900">Appointment Context</h2>
          <dl className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase text-gray-500">Patient</dt>
              <dd className="mt-1 text-sm text-gray-900">{appointment.patientDTO?.fullName ?? '-'}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase text-gray-500">Patient Number</dt>
              <dd className="mt-1 text-sm text-gray-900">{appointment.patientDTO?.patientId ?? '-'}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase text-gray-500">Department</dt>
              <dd className="mt-1 text-sm text-gray-900">{appointment.departmentDTO?.name ?? '-'}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase text-gray-500">Specialization</dt>
              <dd className="mt-1 text-sm text-gray-900">{appointment.specializationDTO?.speciality ?? '-'}</dd>
            </div>
            <div className="md:col-span-2">
              <dt className="text-xs font-medium uppercase text-gray-500">Chief Complaint</dt>
              <dd className="mt-1 text-sm text-gray-900">{appointment.chiefComplaint ?? appointment.reason ?? '-'}</dd>
            </div>
          </dl>
        </Card>

        <Card className="p-5">
          <h2 className="font-semibold text-gray-900">Consultation Entry</h2>
          <p className="mt-2 text-sm text-gray-600">
            {eligible
              ? 'This appointment is checked in and eligible for consultation entry.'
              : 'Consultation entry becomes available after the appointment is checked in.'}
          </p>
          {eligible ? (
            <Link
              className="mt-4 inline-flex rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              to={`/doctor/appointments/${appointment.appointmentNumber}/consultation`}
            >
              Start or Resume Consultation
            </Link>
          ) : (
            <span className="mt-4 inline-flex rounded-md bg-gray-100 px-4 py-2 text-sm font-medium text-gray-500">
              Not eligible yet
            </span>
          )}
        </Card>
      </div>
    </div>
  );
}

