import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button, Card } from '../../../components/shared';
import { ConsultationPrescriptionPanel } from '../components/ConsultationPrescriptionPanel';
import { useDoctorAppointment, useStartDoctorConsultation } from '../hooks/useDoctorAppointments';
import {
  useDoctorConsultation,
  useFinalizeDoctorConsultation,
  useSaveDoctorConsultation,
} from '../hooks/useDoctorConsultation';
import type { ConsultationUpdatePayload, MedicalRecordSummary } from '../types';
import {
  formatDate,
  formatTime,
  getDoctorWorkspaceErrorMessage,
  isCheckedIn,
  normalizeStatus,
} from '../utils';

interface ConsultationFormState {
  readonly diagnosis: string;
  readonly treatment: string;
  readonly notes: string;
}

const emptyForm: ConsultationFormState = {
  diagnosis: '',
  treatment: '',
  notes: '',
};

function toForm(record?: MedicalRecordSummary | null): ConsultationFormState {
  return {
    diagnosis: record?.diagnosis ?? '',
    treatment: record?.treatment ?? '',
    notes: record?.notes ?? '',
  };
}

function isFinalized(record?: MedicalRecordSummary | null): boolean {
  const status = record?.status?.toLowerCase();
  return status === 'completed' || status === 'locked' || Boolean(record?.lockedAt);
}

function isConflict(error: unknown): boolean {
  const maybeError = error as { status?: number; message?: string };
  return (
    maybeError.status === 409 || maybeError.message?.toLowerCase().includes('version conflict') === true
  );
}

function buildPayload(
  record: MedicalRecordSummary,
  form: ConsultationFormState
): ConsultationUpdatePayload {
  return {
    diagnosis: form.diagnosis,
    treatment: form.treatment,
    notes: form.notes,
    expectedVersion: record.version ?? 1,
  };
}

export default function ConsultationEntryPage() {
  const { appointmentNumber } = useParams();
  const appointmentQuery = useDoctorAppointment(appointmentNumber);
  const startMutation = useStartDoctorConsultation(appointmentNumber ?? '');
  const {
    data: startData,
    error: startError,
    isError: isStartError,
    isPending: isStartPending,
    isSuccess: isStartSuccess,
    mutate: startConsultation,
  } = startMutation;
  const [medicalRecordId, setMedicalRecordId] = useState<string | null>(null);
  const consultationQuery = useDoctorConsultation(medicalRecordId ?? undefined);
  const saveMutation = useSaveDoctorConsultation(medicalRecordId ?? '');
  const finalizeMutation = useFinalizeDoctorConsultation(medicalRecordId ?? '');
  const [form, setForm] = useState<ConsultationFormState>(emptyForm);
  const [lastSyncedForm, setLastSyncedForm] = useState<ConsultationFormState>(emptyForm);
  const [notice, setNotice] = useState<string | null>(null);

  const startedRecord = startData?.medicalRecord;
  const consultation = consultationQuery.data ?? startedRecord ?? null;
  const readOnly = isFinalized(consultation);
  const dirty = useMemo(
    () =>
      form.diagnosis !== lastSyncedForm.diagnosis ||
      form.treatment !== lastSyncedForm.treatment ||
      form.notes !== lastSyncedForm.notes,
    [form, lastSyncedForm]
  );

  useEffect(() => {
    if (
      appointmentNumber &&
      appointmentQuery.data &&
      isCheckedIn(appointmentQuery.data.status) &&
      !isStartPending &&
      !isStartSuccess &&
      !isStartError
    ) {
      startConsultation({});
    }
  }, [
    appointmentNumber,
    appointmentQuery.data,
    isStartError,
    isStartPending,
    isStartSuccess,
    startConsultation,
  ]);

  useEffect(() => {
    if (startedRecord?.id) {
      setMedicalRecordId(startedRecord.id);
      setForm(toForm(startedRecord));
      setLastSyncedForm(toForm(startedRecord));
    }
  }, [startedRecord]);

  useEffect(() => {
    if (consultationQuery.data) {
      setForm(toForm(consultationQuery.data));
      setLastSyncedForm(toForm(consultationQuery.data));
    }
  }, [consultationQuery.data]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirty || readOnly) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirty, readOnly]);

  const syncFromAuthoritativeRecord = (record: MedicalRecordSummary) => {
    setForm(toForm(record));
    setLastSyncedForm(toForm(record));
    setNotice(null);
  };

  const handleReloadLatest = async () => {
    setNotice(null);
    const result = await consultationQuery.refetch();
    if (result.data) syncFromAuthoritativeRecord(result.data);
  };

  const handleSave = () => {
    if (!consultation || readOnly) return;
    saveMutation.mutate(buildPayload(consultation, form), {
      onSuccess: (record) => {
        syncFromAuthoritativeRecord(record);
        setNotice('Draft saved from the authoritative backend response.');
      },
      onError: (error) => {
        if (isConflict(error)) {
          setNotice('This consultation changed elsewhere. Reload the latest version before saving again.');
        }
      },
    });
  };

  const handleFinalize = () => {
    if (!consultation || readOnly) return;
    const confirmed = window.confirm('Finalize this consultation now?');
    if (!confirmed) return;
    finalizeMutation.mutate(buildPayload(consultation, form), {
      onSuccess: (record) => {
        syncFromAuthoritativeRecord(record);
        setNotice('Consultation finalized from the authoritative backend response.');
      },
      onError: (error) => {
        if (isConflict(error)) {
          setNotice('This consultation changed elsewhere. Reload the latest version before finalizing.');
        }
      },
    });
  };

  if (appointmentQuery.isLoading) {
    return <div className="text-sm text-gray-500">Preparing consultation workspace...</div>;
  }

  if (appointmentQuery.isError || !appointmentQuery.data) {
    return (
      <Card className="p-6">
        <h1 className="text-lg font-semibold text-gray-900">Consultation unavailable</h1>
        <p className="mt-2 text-sm text-gray-600">
          {getDoctorWorkspaceErrorMessage(
            appointmentQuery.error,
            'Appointment context could not be loaded.'
          )}
        </p>
      </Card>
    );
  }

  if (!isCheckedIn(appointmentQuery.data.status)) {
    return (
      <Card className="p-6">
        <h1 className="text-lg font-semibold text-gray-900">Appointment not checked in</h1>
        <p className="mt-2 text-sm text-gray-600">
          The consultation workspace can be opened only after the appointment is checked in.
        </p>
        <Link
          className="mt-4 inline-flex rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white"
          to={`/doctor/appointments/${appointmentQuery.data.appointmentNumber}`}
        >
          Back to appointment
        </Link>
      </Card>
    );
  }

  if (isStartPending || (medicalRecordId && consultationQuery.isLoading)) {
    return <div className="text-sm text-gray-500">Loading consultation...</div>;
  }

  if (isStartError) {
    return (
      <Card className="p-6">
        <h1 className="text-lg font-semibold text-gray-900">Unable to open consultation</h1>
        <p className="mt-2 text-sm text-gray-600">
          {getDoctorWorkspaceErrorMessage(startError, 'The request failed.')}
        </p>
        <Button className="mt-4" onClick={() => startConsultation({})}>
          Retry
        </Button>
      </Card>
    );
  }

  if (consultationQuery.isError) {
    return (
      <Card className="p-6">
        <h1 className="text-lg font-semibold text-gray-900">Unable to load consultation</h1>
        <p className="mt-2 text-sm text-gray-600">
          {getDoctorWorkspaceErrorMessage(consultationQuery.error, 'The request failed.')}
        </p>
        <Button className="mt-4" onClick={() => void handleReloadLatest()}>
          Reload
        </Button>
      </Card>
    );
  }

  if (!consultation) {
    return <div className="text-sm text-gray-500">Opening consultation...</div>;
  }

  const actionError = saveMutation.error ?? finalizeMutation.error;
  const actionMessage =
    actionError && isConflict(actionError)
      ? (notice ?? getDoctorWorkspaceErrorMessage(actionError, 'The request failed.'))
      : actionError
        ? getDoctorWorkspaceErrorMessage(actionError, 'The request failed.')
        : notice;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-700">Doctor Consultation</p>
          <h1 className="text-2xl font-bold text-gray-900">
            {appointmentQuery.data.patientDTO?.fullName ?? 'Patient consultation'}
          </h1>
          <p className="text-sm text-gray-500">
            {appointmentQuery.data.appointmentNumber} · {formatDate(appointmentQuery.data.appointmentDate)} at{' '}
            {formatTime(appointmentQuery.data.appointmentTime)}
          </p>
        </div>
        <div className="text-right">
          <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
            {normalizeStatus(consultation.status)}
          </span>
          <p className="mt-1 text-xs text-gray-500">Version {consultation.version ?? '-'}</p>
        </div>
      </div>

      <Card className="p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">Patient</p>
            <p className="mt-1 text-sm font-medium text-gray-900">
              {appointmentQuery.data.patientDTO?.fullName ?? '-'}
            </p>
            <p className="text-xs text-gray-500">{appointmentQuery.data.patientDTO?.patientId ?? ''}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">Appointment</p>
            <p className="mt-1 text-sm font-medium text-gray-900">
              {appointmentQuery.data.appointmentNumber}
            </p>
            <p className="text-xs text-gray-500">{normalizeStatus(appointmentQuery.data.status)}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">Record Date</p>
            <p className="mt-1 text-sm font-medium text-gray-900">{formatDate(consultation.recordDate)}</p>
            <p className="text-xs text-gray-500">
              {consultation.recordType ? normalizeStatus(consultation.recordType) : ''}
            </p>
          </div>
        </div>
      </Card>

      {(notice || actionError) && (
        <div
          className={`rounded-md border p-4 text-sm ${
            actionError ? 'border-red-200 bg-red-50 text-red-700' : 'border-blue-200 bg-blue-50 text-blue-700'
          }`}
        >
          <p>{actionMessage}</p>
          {actionError && isConflict(actionError) && (
            <Button className="mt-3" type="button" variant="outline" onClick={() => void handleReloadLatest()}>
              Reload Latest
            </Button>
          )}
        </div>
      )}

      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-gray-900">Clinical Notes</h2>
            <p className="text-sm text-gray-500">Supported fields are diagnosis, treatment and notes only.</p>
          </div>
          {dirty && !readOnly && <span className="text-sm font-medium text-amber-700">Unsaved changes</span>}
          {readOnly && <span className="text-sm font-medium text-gray-600">Read-only finalized consultation</span>}
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-gray-700">Diagnosis</span>
            <textarea
              className="mt-1 min-h-32 w-full rounded-md border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-50"
              disabled={readOnly || saveMutation.isPending || finalizeMutation.isPending}
              maxLength={8000}
              value={form.diagnosis}
              onChange={(event) => setForm((current) => ({ ...current, diagnosis: event.target.value }))}
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-gray-700">Treatment</span>
            <textarea
              className="mt-1 min-h-32 w-full rounded-md border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-50"
              disabled={readOnly || saveMutation.isPending || finalizeMutation.isPending}
              maxLength={8000}
              value={form.treatment}
              onChange={(event) => setForm((current) => ({ ...current, treatment: event.target.value }))}
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-gray-700">Notes</span>
            <textarea
              className="mt-1 min-h-28 w-full rounded-md border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-50"
              disabled={readOnly || saveMutation.isPending || finalizeMutation.isPending}
              maxLength={8000}
              value={form.notes}
              onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
            />
          </label>
        </div>

        <div className="mt-5 flex flex-wrap justify-between gap-3">
          <Link
            className="rounded-md bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700"
            to={`/doctor/appointments/${appointmentQuery.data.appointmentNumber}`}
          >
            Back to appointment
          </Link>
          <div className="flex flex-wrap gap-3">
            {!readOnly && (
              <>
                <Button
                  disabled={!dirty || saveMutation.isPending || finalizeMutation.isPending}
                  loading={saveMutation.isPending}
                  type="button"
                  variant="outline"
                  onClick={handleSave}
                >
                  Save Draft
                </Button>
                <Button
                  disabled={saveMutation.isPending || finalizeMutation.isPending}
                  loading={finalizeMutation.isPending}
                  type="button"
                  onClick={handleFinalize}
                >
                  Finalize Consultation
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>

      <ConsultationPrescriptionPanel
        disabled={readOnly}
        medicalRecordId={consultation.id}
        patientName={appointmentQuery.data.patientDTO?.fullName ?? 'this patient'}
        patientNumber={appointmentQuery.data.patientDTO?.patientId}
      />
    </div>
  );
}
