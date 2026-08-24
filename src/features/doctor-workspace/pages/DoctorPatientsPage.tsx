import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Pagination } from '../../../components/shared';
import { DEFAULT_DOCTOR_PATIENT_FILTERS, useDoctorPatients } from '../hooks/useDoctorPatients';
import type { DoctorPatientSearchFilters } from '../types';
import { formatDate, getDoctorWorkspaceErrorMessage, normalizeStatus } from '../utils';

export default function DoctorPatientsPage() {
  const [draftSearch, setDraftSearch] = useState('');
  const [filters, setFilters] = useState<DoctorPatientSearchFilters>(DEFAULT_DOCTOR_PATIENT_FILTERS);
  const query = useDoctorPatients(filters);
  const patients = query.data?.content ?? [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-blue-700">Doctor Workspace</p>
        <h1 className="text-2xl font-bold text-gray-900">My Patients</h1>
        <p className="text-sm text-gray-500">Doctor-authorized patient access only. No hospital-wide patient fallback is used.</p>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <input
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="Search patient number, name, phone, or email"
            value={draftSearch}
            onChange={(event) => setDraftSearch(event.target.value)}
          />
          <Button
            onClick={() =>
              setFilters({ ...DEFAULT_DOCTOR_PATIENT_FILTERS, search: draftSearch || undefined })
            }
          >
            Search
          </Button>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {query.isLoading ? (
          <div className="p-6 text-sm text-gray-500">Loading patients...</div>
        ) : query.isError ? (
          <div className="p-6">
            <p className="font-medium text-red-700">Unable to load patients</p>
            <p className="mt-1 text-sm text-gray-600">
              {getDoctorWorkspaceErrorMessage(query.error, 'The request failed.')}
            </p>
          </div>
        ) : patients.length === 0 ? (
          <div className="p-6 text-sm text-gray-500">No authorized patients found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50 text-left text-xs font-semibold uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Date of Birth</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {patients.map((patient) => (
                  <tr key={patient.patientNumber}>
                    <td className="px-4 py-3">
                      <Link className="font-medium text-blue-700" to={`/doctor/patients/${patient.patientNumber}`}>
                        {patient.fullName}
                      </Link>
                      <p className="text-xs text-gray-500">{patient.patientNumber}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p>{patient.phone ?? '-'}</p>
                      <p className="text-xs text-gray-500">{patient.email ?? ''}</p>
                    </td>
                    <td className="px-4 py-3">{formatDate(patient.dateOfBirth)}</td>
                    <td className="px-4 py-3">{normalizeStatus(patient.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Pagination
        currentPage={filters.page + 1}
        totalPages={query.data?.totalPages ?? 0}
        disabled={query.isFetching}
        onPageChange={(page) => setFilters((current) => ({ ...current, page: page - 1 }))}
      />
    </div>
  );
}

