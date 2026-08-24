import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Pagination } from '../../../components/shared';
import { DoctorStatusBadge } from '../components/DoctorStatusBadge';
import {
  DEFAULT_DOCTOR_APPOINTMENT_FILTERS,
  useDoctorAppointments,
} from '../hooks/useDoctorAppointments';
import type { DoctorAppointmentSearchFilters } from '../types';
import { formatDate, formatTime, getDoctorWorkspaceErrorMessage, isCheckedIn } from '../utils';

export default function DoctorAppointmentsPage() {
  const [draftSearch, setDraftSearch] = useState('');
  const [draftStatus, setDraftStatus] = useState('');
  const [filters, setFilters] = useState<DoctorAppointmentSearchFilters>(
    DEFAULT_DOCTOR_APPOINTMENT_FILTERS
  );
  const query = useDoctorAppointments(filters);
  const appointments = query.data?.content ?? [];
  const totalPages = query.data?.totalPages ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-blue-700">Doctor Workspace</p>
        <h1 className="text-2xl font-bold text-gray-900">My Appointments</h1>
        <p className="text-sm text-gray-500">Only appointments authorized through Doctor Workspace APIs are shown.</p>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px_auto]">
          <input
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="Search appointment or patient"
            value={draftSearch}
            onChange={(event) => setDraftSearch(event.target.value)}
          />
          <select
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            value={draftStatus}
            onChange={(event) => setDraftStatus(event.target.value)}
          >
            <option value="">All statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="checked_in">Checked in</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <Button
            onClick={() =>
              setFilters({
                ...DEFAULT_DOCTOR_APPOINTMENT_FILTERS,
                search: draftSearch || undefined,
                status: draftStatus || undefined,
              })
            }
          >
            Search
          </Button>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {query.isLoading ? (
          <div className="p-6 text-sm text-gray-500">Loading appointments...</div>
        ) : query.isError ? (
          <div className="p-6">
            <p className="font-medium text-red-700">Unable to load appointments</p>
            <p className="mt-1 text-sm text-gray-600">
              {getDoctorWorkspaceErrorMessage(query.error, 'The request failed.')}
            </p>
            <Button className="mt-4" onClick={() => void query.refetch()}>
              Retry
            </Button>
          </div>
        ) : appointments.length === 0 ? (
          <div className="p-6 text-sm text-gray-500">No appointments found for this doctor workspace.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50 text-left text-xs font-semibold uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Appointment</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Date and Time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Consultation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {appointments.map((appointment) => (
                  <tr key={appointment.appointmentNumber}>
                    <td className="px-4 py-3">
                      <Link className="font-medium text-blue-700" to={`/doctor/appointments/${appointment.appointmentNumber}`}>
                        {appointment.appointmentNumber}
                      </Link>
                      <p className="text-xs text-gray-500">{appointment.reason ?? 'No chief complaint recorded'}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{appointment.patientDTO?.fullName ?? '-'}</p>
                      <p className="text-xs text-gray-500">{appointment.patientDTO?.patientId ?? ''}</p>
                    </td>
                    <td className="px-4 py-3">
                      {formatDate(appointment.appointmentDate)} · {formatTime(appointment.appointmentTime)}
                    </td>
                    <td className="px-4 py-3">
                      <DoctorStatusBadge status={appointment.status} />
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {isCheckedIn(appointment.status) ? 'Ready to start' : 'Available after check-in'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Pagination
        currentPage={filters.page + 1}
        totalPages={totalPages}
        disabled={query.isFetching}
        onPageChange={(page) => setFilters((current) => ({ ...current, page: page - 1 }))}
      />
    </div>
  );
}

