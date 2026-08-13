import React, { useEffect, useState } from 'react';
import { X, User, Phone, Mail, MapPin, Heart, Calendar, FileText, AlertCircle } from 'lucide-react';
import { searchAppointments, searchMedicalRecords } from '../../services/api';
import type {
  AppointmentDto,
  MedicalRecordListItemDto,
  PatientDocumentDto,
  PatientDto,
} from '../../types/api';
import { getCurrentHospitalId } from '../../utils/hospitalManager';

type PatientDetailsTab = 'overview' | 'medical' | 'appointments';

interface PatientDetailsProps {
  patient?: PatientDto;
  documents?: PatientDocumentDto[];
  isLoading?: boolean;
  isError?: boolean;
  message?: string;
  success?: boolean;
  onClose: () => void;
}

interface PatientHistoryState {
  medicalRecords: MedicalRecordListItemDto[];
  appointments: AppointmentDto[];
}

interface PatientHistoryErrors {
  medicalRecords: string | null;
  appointments: string | null;
}

const emptyHistory: PatientHistoryState = {
  medicalRecords: [],
  appointments: [],
};

const calculateAge = (dateOfBirth: string) => {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return age;
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
    case 'active':
      return 'bg-green-100 text-green-800';
    case 'scheduled':
    case 'checked_in':
    case 'pending':
      return 'bg-blue-100 text-blue-800';
    case 'cancelled':
    case 'no_show':
      return 'bg-red-100 text-red-800';
    case 'locked':
      return 'bg-gray-100 text-gray-800';
    case 'amended':
      return 'bg-amber-100 text-amber-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const formatStatus = (status: string) => status.replace(/_/g, ' ');

const parseAllergies = (allergies: string) =>
  allergies
    .split(',')
    .map((allergy) => allergy.trim())
    .filter(Boolean);

export default function PatientDetails({
  patient,
  documents = [],
  isLoading,
  isError,
  message,
  success,
  onClose,
}: PatientDetailsProps) {
  const [activeTab, setActiveTab] = useState<PatientDetailsTab>('overview');
  const [history, setHistory] = useState<PatientHistoryState>(emptyHistory);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [historyErrors, setHistoryErrors] = useState<PatientHistoryErrors>({
    medicalRecords: null,
    appointments: null,
  });

  useEffect(() => {
    if (!patient?.id) {
      setHistory(emptyHistory);
      return;
    }

    const hospitalId = getCurrentHospitalId();
    if (!hospitalId) {
      setHistory(emptyHistory);
      setHistoryErrors({
        medicalRecords: 'Select a hospital to load medical records.',
        appointments: 'Select a hospital to load appointments.',
      });
      return;
    }

    let isMounted = true;

    const loadPatientHistory = async () => {
      setIsHistoryLoading(true);
      setHistoryErrors({ medicalRecords: null, appointments: null });

      try {
        const [medicalRecordsResult, appointmentsResult] = await Promise.allSettled([
          searchMedicalRecords({
            hospitalId,
            patientId: patient.id,
            page: 0,
            size: 20,
            sort: 'recordDate,desc',
          }),
          searchAppointments({
            hospitalId,
            patientId: patient.id,
            page: 0,
            size: 20,
          }),
        ]);

        if (isMounted) {
          setHistory({
            medicalRecords:
              medicalRecordsResult.status === 'fulfilled' ? medicalRecordsResult.value.content : [],
            appointments:
              appointmentsResult.status === 'fulfilled' ? appointmentsResult.value.content : [],
          });
          setHistoryErrors({
            medicalRecords:
              medicalRecordsResult.status === 'rejected' ? 'Unable to load medical records.' : null,
            appointments:
              appointmentsResult.status === 'rejected'
                ? 'Unable to load patient appointments with the current backend search contract.'
                : null,
          });
        }
      } finally {
        if (isMounted) {
          setIsHistoryLoading(false);
        }
      }
    };

    void loadPatientHistory();

    return () => {
      isMounted = false;
    };
  }, [patient?.id]);

  if (message && success === false) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <h2 className="text-lg font-bold text-gray-900">Patient Details</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="p-6 text-center text-red-600 font-semibold">{message}</div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl p-8">Loading patient details...</div>
      </div>
    );
  }

  if (isError || !patient) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl p-8 text-red-500">
          Failed to load patient details.
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: PatientDetailsTab; label: string; icon: typeof User }> = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'medical', label: 'Medical Records', icon: FileText },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
  ];
  const allergies = parseAllergies(patient.allergies || '');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[95vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {patient.firstName} {patient.lastName}
              </h2>
              <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                <span>
                  ID: <span className="font-mono text-blue-600">{patient.patientId}</span>
                </span>
                <span>Age: {calculateAge(patient.dateOfBirth)} years</span>
                <span>
                  Blood Type: <span className="font-medium text-red-600">{patient.bloodType}</span>
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="border-b border-gray-200 bg-white">
          <nav className="flex space-x-8 px-6 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center">
                      <Mail className="w-4 h-4 mr-2 text-gray-400" />
                      <span>{patient.email || 'Not provided'}</span>
                    </div>
                    <div className="flex items-center">
                      <Phone className="w-4 h-4 mr-2 text-gray-400" />
                      <span>{patient.phone}</span>
                    </div>
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                      <span>{patient.address}</span>
                    </div>
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                      <span>DOB: {new Date(patient.dateOfBirth).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-red-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Medical Information</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center">
                      <Heart className="w-4 h-4 mr-2 text-red-500" />
                      <span>
                        Blood Type: <span className="font-medium">{patient.bloodType}</span>
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Allergies:</span>
                      <div className="mt-1">
                        {allergies.length ? (
                          allergies.map((allergy) => (
                            <span
                              key={allergy}
                              className="inline-block bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs mr-1 mb-1"
                            >
                              {allergy}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-500">None</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <span className="font-medium">Medical History:</span>
                      <p className="mt-1 text-gray-700">{patient.medicalHistory || 'None'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Emergency Contact</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Contact Name:</span>
                    <p className="text-gray-700">{patient.emergencyContact}</p>
                  </div>
                  <div>
                    <span className="font-medium">Contact Phone:</span>
                    <p className="text-gray-700">{patient.emergencyPhone}</p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Identity Documents</h3>
                {documents.length === 0 ? (
                  <p className="text-sm text-gray-500">No identity documents found.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {documents.map((doc) => (
                      <div key={doc.id} className="bg-white rounded-lg p-4 border">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">
                            {doc.type.toUpperCase()}
                          </span>
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              doc.isVerified
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {doc.isVerified ? 'Verified' : 'Invalid'}
                          </span>
                        </div>
                        <p className="text-sm font-mono text-gray-700">{doc.documentNumber}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'medical' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Medical Records</h3>
              {isHistoryLoading ? (
                <p className="text-sm text-gray-500">Loading medical records...</p>
              ) : historyErrors.medicalRecords ? (
                <div className="flex items-center p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                  <span>{historyErrors.medicalRecords}</span>
                </div>
              ) : history.medicalRecords.length === 0 ? (
                <p className="text-sm text-gray-500">No medical records found for this patient.</p>
              ) : (
                history.medicalRecords.map((record) => (
                  <div key={record.id} className="bg-white border border-gray-200 rounded-lg p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <FileText className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {record.recordType.toUpperCase()} Record
                          </h4>
                          <p className="text-sm text-gray-600">Doctor ID: {record.doctorId}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          {new Date(record.recordDate).toLocaleDateString()}
                        </div>
                        <span
                          className={`inline-block px-2 py-1 rounded-full text-xs ${getStatusColor(record.status)}`}
                        >
                          {formatStatus(record.status)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Appointments</h3>
              {isHistoryLoading ? (
                <p className="text-sm text-gray-500">Loading appointments...</p>
              ) : historyErrors.appointments ? (
                <div className="flex items-center p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                  <span>{historyErrors.appointments}</span>
                </div>
              ) : history.appointments.length === 0 ? (
                <p className="text-sm text-gray-500">No appointments found for this patient.</p>
              ) : (
                history.appointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="bg-white border border-gray-200 rounded-lg p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Calendar className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {appointment.reason || 'Appointment'}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {appointment.doctorDTO?.fullName || 'Doctor'}
                            {appointment.departmentDTO
                              ? ` - ${appointment.departmentDTO.name}`
                              : ''}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          {new Date(appointment.appointmentDate).toLocaleDateString()} at{' '}
                          {appointment.appointmentTime}
                        </div>
                        <span
                          className={`inline-block px-2 py-1 rounded-full text-xs ${getStatusColor(appointment.status)}`}
                        >
                          {formatStatus(appointment.status)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
