import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  FileText,
  User,
  Calendar,
  Stethoscope,
  Eye,
  Edit,
  Lock,
  FilePlus,
  X,
} from 'lucide-react';
import {
  getDoctor,
  getMedicalRecord,
  getPatient,
  lockMedicalRecord,
  searchMedicalRecords,
} from '../../services/api';
import type {
  DoctorDto,
  MedicalRecordDetailDto,
  MedicalRecordListItemDto,
  PatientEnvelopeDto,
} from '../../types/api';
import { getCurrentHospitalId } from '../../utils/hospitalManager';
import MedicalRecordForm from './MedicalRecordForm';

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    return response?.data?.message || fallback;
  }
  return fallback;
};

const formatDate = (value: string) => new Date(value).toLocaleDateString();

const formatLabel = (value: string) =>
  value
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

const getPatientDisplay = (patient?: PatientEnvelopeDto) => {
  if (!patient) return null;
  const dto = patient.patientDTO;
  const fullName = [dto.firstName, dto.lastName].filter(Boolean).join(' ').trim();
  return {
    title: fullName || dto.patientId || 'Patient',
    subtitle: dto.patientId || 'Patient ID unavailable',
  };
};

const getDoctorDisplay = (doctor?: DoctorDto) => {
  if (!doctor) return null;
  const fullName =
    doctor.fullName || [doctor.firstName, doctor.lastName].filter(Boolean).join(' ').trim();
  return {
    title: fullName || doctor.doctorCode || 'Doctor',
    subtitle: doctor.doctorCode || 'Doctor code unavailable',
  };
};

export default function MedicalRecordsList() {
  const [records, setRecords] = useState<MedicalRecordListItemDto[]>([]);
  const [patientLookup, setPatientLookup] = useState<
    Record<string, ReturnType<typeof getPatientDisplay>>
  >({});
  const [doctorLookup, setDoctorLookup] = useState<
    Record<string, ReturnType<typeof getDoctorDisplay>>
  >({});
  const [searchTerm, setSearchTerm] = useState('');
  const [patientFilter, setPatientFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecordDetailDto | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit' | 'amend'>('create');
  const [formRecord, setFormRecord] = useState<MedicalRecordDetailDto | null>(null);
  const [isLocking, setIsLocking] = useState(false);

  const hospitalId = getCurrentHospitalId();
  const userId = sessionStorage.getItem('userId') || '';
  const selectedPatientDisplay = selectedRecord ? patientLookup[selectedRecord.patientId] : null;
  const selectedDoctorDisplay = selectedRecord ? doctorLookup[selectedRecord.doctorId] : null;

  const uniquePatientIds = useMemo(
    () => Array.from(new Set(records.map((record) => record.patientId))).filter(Boolean),
    [records]
  );

  const uniqueDoctorIds = useMemo(
    () => Array.from(new Set(records.map((record) => record.doctorId))).filter(Boolean),
    [records]
  );

  const loadDisplayLookups = useCallback(async () => {
    const [patientResults, doctorResults] = await Promise.all([
      Promise.allSettled(uniquePatientIds.map((patientId) => getPatient(patientId))),
      Promise.allSettled(uniqueDoctorIds.map((doctorId) => getDoctor(doctorId))),
    ]);

    const nextPatientLookup: Record<string, ReturnType<typeof getPatientDisplay>> = {};
    patientResults.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        nextPatientLookup[uniquePatientIds[index]] = getPatientDisplay(result.value);
      }
    });

    const nextDoctorLookup: Record<string, ReturnType<typeof getDoctorDisplay>> = {};
    doctorResults.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        nextDoctorLookup[uniqueDoctorIds[index]] = getDoctorDisplay(result.value);
      }
    });

    setPatientLookup(nextPatientLookup);
    setDoctorLookup(nextDoctorLookup);
  }, [uniqueDoctorIds, uniquePatientIds]);

  const loadRecords = useCallback(async () => {
    if (!hospitalId) {
      setRecords([]);
      setError('Hospital context is required to load medical records.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const response = await searchMedicalRecords({
        hospitalId,
        patientId: patientFilter === 'all' ? undefined : patientFilter,
        dateFrom: dateFilter || undefined,
        dateTo: dateFilter || undefined,
        page: 0,
        size: 20,
        sort: 'recordDate,desc',
      });
      setRecords(response.content);
    } catch (loadError) {
      setRecords([]);
      setError(getErrorMessage(loadError, 'Failed to load medical records.'));
    } finally {
      setIsLoading(false);
    }
  }, [dateFilter, hospitalId, patientFilter]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  useEffect(() => {
    if (records.length === 0) {
      setPatientLookup({});
      setDoctorLookup({});
      return;
    }
    loadDisplayLookups();
  }, [loadDisplayLookups, records.length]);

  const openRecordDetail = async (recordId: string) => {
    try {
      setSelectedRecordId(recordId);
      setSelectedRecord(null);
      setDetailError(null);
      setIsDetailLoading(true);
      const detail = await getMedicalRecord(recordId);
      setSelectedRecord(detail);
    } catch (loadError) {
      setDetailError(getErrorMessage(loadError, 'Failed to load medical record details.'));
    } finally {
      setIsDetailLoading(false);
    }
  };

  const refreshSelectedRecord = useCallback(async () => {
    if (!selectedRecordId) {
      return;
    }

    try {
      setDetailError(null);
      setIsDetailLoading(true);
      const detail = await getMedicalRecord(selectedRecordId);
      setSelectedRecord(detail);
    } catch (loadError) {
      setDetailError(getErrorMessage(loadError, 'Failed to refresh medical record details.'));
    } finally {
      setIsDetailLoading(false);
    }
  }, [selectedRecordId]);

  const closeRecordDetail = () => {
    setSelectedRecordId(null);
    setSelectedRecord(null);
    setDetailError(null);
  };

  const openCreateForm = () => {
    setFormMode('create');
    setFormRecord(null);
    setShowRecordForm(true);
  };

  const openEditForm = async (recordId: string) => {
    try {
      setError(null);
      const detail = await getMedicalRecord(recordId);
      if (detail.status === 'locked') {
        setError('Locked medical records are read-only. Create an amendment instead.');
        return;
      }
      setFormMode('edit');
      setFormRecord(detail);
      setShowRecordForm(true);
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Failed to load medical record for editing.'));
    }
  };

  const openAmendForm = () => {
    if (!selectedRecord || selectedRecord.status !== 'locked') {
      setDetailError('Only locked records can be amended.');
      return;
    }
    setFormMode('amend');
    setFormRecord(selectedRecord);
    setShowRecordForm(true);
  };

  const handleFormSaved = async (savedRecord: MedicalRecordDetailDto) => {
    setShowRecordForm(false);
    setFormRecord(null);
    await loadRecords();
    if (selectedRecordId) {
      setSelectedRecord(savedRecord);
      await refreshSelectedRecord();
    } else {
      await openRecordDetail(savedRecord.id);
    }
  };

  const handleLockRecord = async () => {
    if (!selectedRecord) {
      return;
    }
    if (!userId) {
      setDetailError('Authenticated user context is required to lock a medical record.');
      return;
    }

    try {
      setIsLocking(true);
      setDetailError(null);
      const lockedRecord = await lockMedicalRecord(selectedRecord.id, {
        lockedBy: userId,
        expectedVersion: selectedRecord.version,
      });
      setSelectedRecord(lockedRecord);
      await loadRecords();
      await refreshSelectedRecord();
    } catch (lockError) {
      setDetailError(getErrorMessage(lockError, 'Failed to lock medical record.'));
    } finally {
      setIsLocking(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Medical Records</h1>
          <p className="text-gray-600">Patient medical history and treatment records</p>
        </div>
        <button
          onClick={openCreateForm}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>New Record</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by patient, doctor, or diagnosis..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={patientFilter}
                onChange={(e) => setPatientFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Patients</option>
                {uniquePatientIds.map((patientId) => (
                  <option key={patientId} value={patientId}>
                    {patientLookup[patientId]?.title || 'Patient unavailable'}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-red-800">{error}</p>
            <button
              onClick={loadRecords}
              className="text-sm font-medium text-red-700 hover:text-red-900"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Records List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Doctor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Diagnosis
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {records.map((record) => {
                const patientDisplay = patientLookup[record.patientId];
                const doctorDisplay = doctorLookup[record.doctorId];

                return (
                  <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-green-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {patientDisplay?.title || 'Patient'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {patientDisplay?.subtitle || 'Patient lookup unavailable'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Stethoscope className="w-4 h-4 text-blue-500 mr-2" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {doctorDisplay?.title || 'Doctor'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {doctorDisplay?.subtitle || 'Doctor lookup unavailable'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 font-medium">
                        {formatLabel(record.recordType)}
                      </div>
                      <div className="text-sm text-gray-500 mt-1 max-w-xs truncate">
                        {formatLabel(record.status)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{formatDate(record.recordDate)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => openRecordDetail(record.id)}
                          className="text-blue-600 hover:text-blue-900 p-1 rounded transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {record.status !== 'locked' && (
                          <button
                            onClick={() => openEditForm(record.id)}
                            className="text-green-600 hover:text-green-900 p-1 rounded transition-colors"
                            title="Edit Record"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {isLoading && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <div className="text-gray-500">Loading medical records...</div>
          </div>
        )}

        {!isLoading && records.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <div className="text-gray-500">No medical records found matching your criteria.</div>
          </div>
        )}
      </div>

      {/* Record Detail Modal */}
      {selectedRecordId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Medical Record Details</h2>
                  <p className="text-sm text-gray-500">
                    {selectedRecord
                      ? `${formatLabel(selectedRecord.recordType)} - ${formatDate(selectedRecord.recordDate)}`
                      : 'Loading record details...'}
                  </p>
                </div>
              </div>
              <button
                onClick={closeRecordDetail}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {isDetailLoading && (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <div className="text-gray-500">Loading medical record details...</div>
                </div>
              )}

              {detailError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-sm text-red-800">{detailError}</p>
                </div>
              )}

              {selectedRecord && !isDetailLoading && (
                <>
                  <div className="flex items-center justify-end space-x-3">
                    {selectedRecord.status !== 'locked' && (
                      <>
                        <button
                          onClick={() => openEditForm(selectedRecord.id)}
                          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center space-x-2 transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={handleLockRecord}
                          disabled={isLocking}
                          className="px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50"
                        >
                          <Lock className="w-4 h-4" />
                          <span>{isLocking ? 'Locking...' : 'Lock'}</span>
                        </button>
                      </>
                    )}
                    {selectedRecord.status === 'locked' && (
                      <button
                        onClick={openAmendForm}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center space-x-2 transition-colors"
                      >
                        <FilePlus className="w-4 h-4" />
                        <span>Create Amendment</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-3">
                        Patient Information
                      </h3>
                      <div className="space-y-2 text-sm">
                        <p>
                          <span className="font-medium">Patient:</span>{' '}
                          {selectedPatientDisplay?.title || 'Patient'}
                        </p>
                        <p>
                          <span className="font-medium">Patient ID:</span>{' '}
                          {selectedPatientDisplay?.subtitle || 'Patient lookup unavailable'}
                        </p>
                        <p>
                          <span className="font-medium">Appointment:</span>{' '}
                          {selectedRecord.appointmentId ? 'Linked' : 'N/A'}
                        </p>
                        <p>
                          <span className="font-medium">Encounter:</span>{' '}
                          {selectedRecord.encounterId ? 'Linked' : 'N/A'}
                        </p>
                        <p>
                          <span className="font-medium">Record Type:</span>{' '}
                          {formatLabel(selectedRecord.recordType)}
                        </p>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-3">Doctor Information</h3>
                      <div className="space-y-2 text-sm">
                        <p>
                          <span className="font-medium">Doctor:</span>{' '}
                          {selectedDoctorDisplay?.title || 'Doctor'}
                        </p>
                        <p>
                          <span className="font-medium">Doctor ID:</span>{' '}
                          {selectedDoctorDisplay?.subtitle || 'Doctor lookup unavailable'}
                        </p>
                        <p>
                          <span className="font-medium">Status:</span>{' '}
                          {formatLabel(selectedRecord.status)}
                        </p>
                        <p>
                          <span className="font-medium">Version:</span> {selectedRecord.version}
                        </p>
                        <p>
                          <span className="font-medium">Locked At:</span>{' '}
                          {selectedRecord.lockedAt || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">Medical Details</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Diagnosis
                        </label>
                        <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">
                          {selectedRecord.diagnosis}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Treatment
                        </label>
                        <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">
                          {selectedRecord.treatment}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Notes
                        </label>
                        <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">
                          {selectedRecord.notes || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Medical Record Form */}
      {showRecordForm && (
        <MedicalRecordForm
          mode={formMode}
          record={formRecord || undefined}
          onSaved={handleFormSaved}
          onCancel={() => {
            setShowRecordForm(false);
            setFormRecord(null);
          }}
        />
      )}
    </div>
  );
}
