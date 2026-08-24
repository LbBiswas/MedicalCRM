import { Calendar, UserRound, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../../../components/shared';
import { useDoctorWorkspaceContext } from '../context/useDoctorWorkspaceContext';
import {
  DEFAULT_DOCTOR_APPOINTMENT_FILTERS,
  useDoctorAppointments,
} from '../hooks/useDoctorAppointments';
import { DEFAULT_DOCTOR_PATIENT_FILTERS, useDoctorPatients } from '../hooks/useDoctorPatients';
import { DoctorStatusBadge } from '../components/DoctorStatusBadge';
import { formatDate, formatTime } from '../utils';

const today = new Date().toISOString().slice(0, 10);

export default function DoctorDashboardPage() {
  const { identity } = useDoctorWorkspaceContext();
  const todayAppointments = useDoctorAppointments({
    ...DEFAULT_DOCTOR_APPOINTMENT_FILTERS,
    appointmentDate: today,
    size: 5,
  });
  const readyAppointments = useDoctorAppointments({
    ...DEFAULT_DOCTOR_APPOINTMENT_FILTERS,
    status: 'checked_in',
    size: 5,
  });
  const patients = useDoctorPatients({ ...DEFAULT_DOCTOR_PATIENT_FILTERS, size: 5 });

  const doctorName =
    identity.doctor.fullName ??
    [identity.doctor.firstName, identity.doctor.lastName].filter(Boolean).join(' ') ??
    'Doctor';

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-blue-700">Doctor Workspace</p>
        <h1 className="text-2xl font-bold text-gray-900">Welcome, {doctorName}</h1>
        <p className="text-sm text-gray-500">
          Doctor-scoped workspace resolved from the active authenticated hospital context.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Link to="/doctor/appointments" className="block">
          <Card className="h-full p-5 transition hover:border-blue-300 hover:shadow-md">
            <Calendar className="mb-3 h-6 w-6 text-blue-600" />
            <h2 className="font-semibold text-gray-900">My Appointments</h2>
            <p className="mt-1 text-sm text-gray-500">Review doctor-authorized appointments.</p>
          </Card>
        </Link>
        <Link to="/doctor/patients" className="block">
          <Card className="h-full p-5 transition hover:border-blue-300 hover:shadow-md">
            <Users className="mb-3 h-6 w-6 text-blue-600" />
            <h2 className="font-semibold text-gray-900">My Patients</h2>
            <p className="mt-1 text-sm text-gray-500">Open patients authorized by clinical relationship.</p>
          </Card>
        </Link>
        <Card className="p-5">
          <UserRound className="mb-3 h-6 w-6 text-blue-600" />
          <h2 className="font-semibold text-gray-900">Doctor Context</h2>
          <p className="mt-1 text-sm text-gray-500">{identity.doctor.doctorCode ?? 'Profile resolved'}</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Today</h2>
            <Link className="text-sm font-medium text-blue-700" to="/doctor/appointments">
              View all
            </Link>
          </div>
          {todayAppointments.isLoading ? (
            <p className="text-sm text-gray-500">Loading appointments...</p>
          ) : (todayAppointments.data?.content.length ?? 0) === 0 ? (
            <p className="text-sm text-gray-500">No appointments scheduled today.</p>
          ) : (
            <div className="space-y-3">
              {todayAppointments.data?.content.map((appointment) => (
                <Link
                  className="block rounded-md border border-gray-200 p-3 hover:bg-gray-50"
                  key={appointment.appointmentNumber}
                  to={`/doctor/appointments/${appointment.appointmentNumber}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-gray-900">{appointment.patientDTO?.fullName ?? 'Patient'}</p>
                      <p className="text-xs text-gray-500">
                        {formatTime(appointment.appointmentTime)} · {appointment.appointmentNumber}
                      </p>
                    </div>
                    <DoctorStatusBadge status={appointment.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Consultation Ready</h2>
            <Link className="text-sm font-medium text-blue-700" to="/doctor/appointments">
              Open queue
            </Link>
          </div>
          {readyAppointments.isLoading ? (
            <p className="text-sm text-gray-500">Loading ready appointments...</p>
          ) : (readyAppointments.data?.content.length ?? 0) === 0 ? (
            <p className="text-sm text-gray-500">No checked-in appointments are waiting.</p>
          ) : (
            <div className="space-y-3">
              {readyAppointments.data?.content.map((appointment) => (
                <Link
                  className="block rounded-md border border-gray-200 p-3 hover:bg-gray-50"
                  key={appointment.appointmentNumber}
                  to={`/doctor/appointments/${appointment.appointmentNumber}`}
                >
                  <p className="font-medium text-gray-900">{appointment.patientDTO?.fullName ?? 'Patient'}</p>
                  <p className="text-xs text-gray-500">
                    {formatDate(appointment.appointmentDate)} · {formatTime(appointment.appointmentTime)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Recent Authorized Patients</h2>
          <Link className="text-sm font-medium text-blue-700" to="/doctor/patients">
            View patients
          </Link>
        </div>
        {patients.isLoading ? (
          <p className="text-sm text-gray-500">Loading patients...</p>
        ) : (patients.data?.content.length ?? 0) === 0 ? (
          <p className="text-sm text-gray-500">No authorized patients found.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {patients.data?.content.map((patient) => (
              <Link
                className="rounded-md border border-gray-200 p-3 hover:bg-gray-50"
                key={patient.patientNumber}
                to={`/doctor/patients/${patient.patientNumber}`}
              >
                <p className="font-medium text-gray-900">{patient.fullName}</p>
                <p className="text-xs text-gray-500">{patient.patientNumber}</p>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
