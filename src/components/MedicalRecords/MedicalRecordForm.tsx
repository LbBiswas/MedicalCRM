import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { X, Save, FileText, User, Stethoscope } from 'lucide-react';
import {
  amendMedicalRecord,
  createMedicalRecord,
  getDoctors,
  getPatients,
  updateMedicalRecord,
} from '../../services/api';
import type {
  AmendMedicalRecordPayload,
  CreateMedicalRecordPayload,
  DoctorDto,
  MedicalRecordDetailDto,
  RecordType,
  UpdateMedicalRecordPayload,
} from '../../types/api';
import { getCurrentHospitalId } from '../../utils/hospitalManager';

type MedicalRecordFormMode = 'create' | 'edit' | 'amend';

type PatientOption = {
  id: string;
  label: string;
};

type DoctorOption = {
  id: string;
  label: string;
};

interface MedicalRecordFormProps {
  mode?: MedicalRecordFormMode;
  record?: MedicalRecordDetailDto;
  onSaved: (record: MedicalRecordDetailDto) => void;
  onCancel: () => void;
}

type BackendErrorBody = {
  message?: string;
  errors?:
    Record<string, string | string[]> | Array<{ field?: string; message?: string; code?: string }>;
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { data?: BackendErrorBody } }).response;
    const data = response?.data;
    if (data?.errors) {
      if (Array.isArray(data.errors)) {
        return data.errors
          .map((item) => [item.field, item.message || item.code].filter(Boolean).join(': '))
          .filter(Boolean)
          .join(' ');
      }
      return Object.entries(data.errors)
        .map(
          ([field, message]) => `${field}: ${Array.isArray(message) ? message.join(', ') : message}`
        )
        .join(' ');
    }
    return data?.message || fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};

const toInputDate = (value?: string) =>
  value ? value.split('T')[0] : new Date().toISOString().split('T')[0];

const getPatientName = (patient: { firstName?: string; lastName?: string; patientId?: string }) => {
  const fullName = [patient.firstName, patient.lastName].filter(Boolean).join(' ').trim();
  return fullName || patient.patientId || 'Unnamed patient';
};

const getDoctorName = (doctor: DoctorDto) =>
  doctor.fullName ||
  [doctor.firstName, doctor.lastName].filter(Boolean).join(' ').trim() ||
  doctor.doctorCode ||
  'Unnamed doctor';

export default function MedicalRecordForm({
  mode = 'create',
  record,
  onSaved,
  onCancel,
}: MedicalRecordFormProps) {
  const hospitalId = getCurrentHospitalId();
  const userId = sessionStorage.getItem('userId') || '';
  const isCreateMode = mode === 'create';
  const isAmendMode = mode === 'amend';
  const isRecordLocked = record?.status === 'locked';

  const [formData, setFormData] = useState({
    patientId: record?.patientId || '',
    doctorId: record?.doctorId || '',
    recordType: record?.recordType || ('opd' as RecordType),
    diagnosis: record?.diagnosis || '',
    treatment: record?.treatment || '',
    notes: record?.notes || '',
    recordDate: toInputDate(record?.recordDate),
    status: record?.status || 'draft',
  });
  const [patients, setPatients] = useState<PatientOption[]>([]);
  const [doctors, setDoctors] = useState<DoctorOption[]>([]);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const title = useMemo(() => {
    if (isAmendMode) return 'Amend Medical Record';
    return record ? 'Edit Medical Record' : 'New Medical Record';
  }, [isAmendMode, record]);

  const subtitle = useMemo(() => {
    if (isAmendMode) return 'Create a linked amendment for a locked record';
    return record ? 'Update medical record information' : 'Create a new medical record';
  }, [isAmendMode, record]);

  const loadPatients = useCallback(async () => {
    if (!hospitalId) {
      setPatients([]);
      return;
    }

    try {
      setLoadingPatients(true);
      const response = await getPatients({
        page: 0,
        size: 100,
        hospitalId,
        sort: ['firstName,asc'],
      });
      const options = response.content.map((item) => {
        const patient = item.patientDTO;
        return {
          id: patient.id,
          label: `${getPatientName(patient)} (${patient.patientId})`,
        };
      });
      setPatients(options);
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Failed to load patients.'));
      setPatients([]);
    } finally {
      setLoadingPatients(false);
    }
  }, [hospitalId]);

  const loadDoctors = useCallback(async () => {
    if (!hospitalId) {
      setDoctors([]);
      return;
    }

    try {
      setLoadingDoctors(true);
      const response = await getDoctors({
        page: 0,
        size: 100,
        hospitalId,
      });
      const options = response.content.map((doctor) => ({
        id: doctor.id,
        label: `${getDoctorName(doctor)}${doctor.specializations[0]?.speciality ? ` - ${doctor.specializations[0].speciality}` : ''}`,
      }));
      setDoctors(options);
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Failed to load doctors.'));
      setDoctors([]);
    } finally {
      setLoadingDoctors(false);
    }
  }, [hospitalId]);

  useEffect(() => {
    loadPatients();
    loadDoctors();
  }, [loadDoctors, loadPatients]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!hospitalId) {
      setError('Hospital context is required to save medical records.');
      return;
    }
    if ((isAmendMode || !isCreateMode) && !record) {
      setError('Medical record details are required for this action.');
      return;
    }
    if (isAmendMode && !userId) {
      setError('Authenticated user context is required to create an amendment.');
      return;
    }

    try {
      setIsSaving(true);
      let savedRecord: MedicalRecordDetailDto;

      if (isAmendMode && record) {
        const payload: AmendMedicalRecordPayload = {
          recordType: formData.recordType,
          diagnosis: formData.diagnosis,
          treatment: formData.treatment,
          notes: formData.notes || undefined,
          recordDate: formData.recordDate,
          createdBy: userId,
          expectedParentVersion: record.version,
        };
        savedRecord = await amendMedicalRecord(record.id, payload);
      } else if (record) {
        const payload: UpdateMedicalRecordPayload = {
          diagnosis: formData.diagnosis,
          treatment: formData.treatment,
          notes: formData.notes || undefined,
          status: formData.status,
          expectedVersion: record.version,
        };
        savedRecord = await updateMedicalRecord(record.id, payload);
      } else {
        const payload: CreateMedicalRecordPayload = {
          hospitalId,
          patientId: formData.patientId,
          doctorId: formData.doctorId,
          recordType: formData.recordType,
          diagnosis: formData.diagnosis,
          treatment: formData.treatment,
          notes: formData.notes || undefined,
          recordDate: formData.recordDate,
        };
        savedRecord = await createMedicalRecord(payload);
      }

      onSaved(savedRecord);
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'Failed to save medical record.'));
    } finally {
      setIsSaving(false);
    }
  };

  const disableClinicalFields = !isAmendMode && isRecordLocked;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
              <p className="text-sm text-gray-500">{subtitle}</p>
            </div>
          </div>
          <button
            onClick={onCancel}
            disabled={isSaving}
            className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {disableClinicalFields && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-800">
                Locked medical records are read-only. Create an amendment to make clinical changes.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <User className="w-4 h-4 inline mr-1" />
                Patient *
              </label>
              <select
                name="patientId"
                value={formData.patientId}
                onChange={handleChange}
                required
                disabled={!isCreateMode || isSaving || loadingPatients}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              >
                <option value="">
                  {loadingPatients ? 'Loading patients...' : 'Select Patient'}
                </option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.label}
                  </option>
                ))}
                {!loadingPatients && patients.length === 0 && (
                  <option value="" disabled>
                    No patients available
                  </option>
                )}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Stethoscope className="w-4 h-4 inline mr-1" />
                Doctor *
              </label>
              <select
                name="doctorId"
                value={formData.doctorId}
                onChange={handleChange}
                required
                disabled={!isCreateMode || isSaving || loadingDoctors}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              >
                <option value="">{loadingDoctors ? 'Loading doctors...' : 'Select Doctor'}</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.label}
                  </option>
                ))}
                {!loadingDoctors && doctors.length === 0 && (
                  <option value="" disabled>
                    No doctors available
                  </option>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Record Date *</label>
              <input
                type="date"
                name="recordDate"
                value={formData.recordDate}
                onChange={handleChange}
                required
                disabled={(!isCreateMode && !isAmendMode) || isSaving || disableClinicalFields}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Record Type *</label>
              <select
                name="recordType"
                value={formData.recordType}
                onChange={handleChange}
                required
                disabled={(!isCreateMode && !isAmendMode) || isSaving || disableClinicalFields}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              >
                <option value="opd">OPD</option>
                <option value="emergency">Emergency</option>
              </select>
            </div>
          </div>

          {!isCreateMode && !isAmendMode && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                disabled={isSaving || disableClinicalFields}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              >
                <option value="draft">Draft</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis *</label>
              <input
                type="text"
                name="diagnosis"
                value={formData.diagnosis}
                onChange={handleChange}
                required
                disabled={isSaving || disableClinicalFields}
                placeholder="Primary diagnosis"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Treatment *</label>
              <textarea
                name="treatment"
                value={formData.treatment}
                onChange={handleChange}
                required
                disabled={isSaving || disableClinicalFields}
                rows={3}
                placeholder="Treatment plan and procedures"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prescription</label>
              <textarea
                value="Prescription is not currently supported by the Medical Records backend."
                disabled
                rows={2}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-100 text-gray-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Additional Notes
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                disabled={isSaving || disableClinicalFields}
                rows={4}
                placeholder="Additional observations, follow-up instructions, etc."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSaving}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || disableClinicalFields}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              <span>
                {isSaving
                  ? 'Saving...'
                  : isAmendMode
                    ? 'Create Amendment'
                    : record
                      ? 'Update Record'
                      : 'Create Record'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
