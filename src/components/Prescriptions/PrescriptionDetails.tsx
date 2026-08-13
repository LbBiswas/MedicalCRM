import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ban, Calendar, FileText, UserRound } from 'lucide-react';
import { toast } from 'react-toastify';
import { PRESCRIPTION_PERMISSIONS, PRESCRIPTION_STATUS } from '../../constants/prescriptions';
import { cancelPrescription, getDoctor, getPatient } from '../../services/api';
import { queryKeys } from '../../services/queryKeys';
import type { DoctorDto, PatientEnvelopeDto, PrescriptionDetailDto } from '../../types/api';
import { formatPrescriptionDate } from '../../utils/prescriptionUtils';
import { hasPermission } from '../../utils/permissions';
import { useAuth } from '../../context/useAuth';
import {
  PrescriptionDocumentActions,
  buildPrescriptionDocumentContext,
} from '../../features/clinical-documents';
import ConfirmDialog from './ConfirmDialog';
import ErrorState from './ErrorState';
import PrescriptionMedicineTable from './PrescriptionMedicineTable';
import PrescriptionReferenceDisplay from './PrescriptionReferenceDisplay';
import PrescriptionStatusBadge from './PrescriptionStatusBadge';

interface PrescriptionDetailsProps {
  prescription: PrescriptionDetailDto;
}

const displayValue = (value: string | null): string => value || '-';

const patientDocumentDisplay = (patient?: PatientEnvelopeDto) => {
  const dto = patient?.patientDTO;
  if (!dto) return {};

  return {
    patientName: [dto.firstName, dto.lastName].filter(Boolean).join(' ').trim() || dto.patientId,
    patientNumber: dto.patientId,
  };
};

const doctorDocumentDisplay = (doctor?: DoctorDto) => {
  if (!doctor) return {};

  return {
    doctorName:
      doctor.fullName ||
      [doctor.firstName, doctor.lastName].filter(Boolean).join(' ').trim() ||
      doctor.doctorCode ||
      undefined,
    doctorCode: doctor.doctorCode || undefined,
  };
};

const mutationErrorMessage = (error: unknown): string => {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  if (error instanceof Error) return error.message;
  return 'Failed to cancel prescription';
};

export default function PrescriptionDetails({ prescription }: PrescriptionDetailsProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const canCancel = hasPermission(user, PRESCRIPTION_PERMISSIONS.CANCEL);
  const canRead = hasPermission(user, PRESCRIPTION_PERMISSIONS.READ);
  const isCancellable =
    prescription.status === PRESCRIPTION_STATUS.DRAFT ||
    prescription.status === PRESCRIPTION_STATUS.ACTIVE;
  const showCancel = canCancel && isCancellable;

  const patientQuery = useQuery({
    queryKey: ['prescriptions', 'document-display', 'patient', prescription.patientId],
    queryFn: () => getPatient(prescription.patientId),
    enabled: canRead && Boolean(prescription.patientId),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const doctorQuery = useQuery({
    queryKey: ['prescriptions', 'document-display', 'doctor', prescription.doctorId],
    queryFn: () => getDoctor(prescription.doctorId),
    enabled: canRead && Boolean(prescription.doctorId),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const prescriptionDocumentContext = buildPrescriptionDocumentContext(prescription, {
    ...patientDocumentDisplay(patientQuery.data),
    ...doctorDocumentDisplay(doctorQuery.data),
  });

  const cancelMutation = useMutation({
    mutationFn: () =>
      cancelPrescription(prescription.id, {
        expectedVersion: prescription.version,
        cancellationReason: 'Cancelled from prescription details',
      }),
    onSuccess: (cancelledPrescription) => {
      toast.success('Prescription cancelled successfully');
      setIsConfirmOpen(false);
      void queryClient.invalidateQueries({
        queryKey: queryKeys.prescriptions.detail(prescription.id),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.prescriptions.lists() });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.prescriptions.patient(prescription.patientId),
      });
      queryClient.setQueryData(
        queryKeys.prescriptions.detail(prescription.id),
        cancelledPrescription
      );
    },
    onError: (error: unknown) => {
      setMutationError(mutationErrorMessage(error));
    },
  });

  return (
    <div className="space-y-6">
      {mutationError && (
        <ErrorState
          title="Prescription could not be cancelled"
          message={mutationError}
          onRetry={() => setMutationError(null)}
        />
      )}

      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-semibold text-gray-900">
                {prescription.prescriptionNumber}
              </h2>
              <PrescriptionStatusBadge status={prescription.status} />
            </div>
            <p className="text-sm text-gray-500">Version {prescription.version}</p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
            <PrescriptionDocumentActions context={prescriptionDocumentContext} />
            {showCancel && (
              <button
                type="button"
                onClick={() => setIsConfirmOpen(true)}
                disabled={cancelMutation.isPending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <Ban className="h-4 w-4" />
                Cancel Prescription
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-lg bg-gray-50 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-500">
              <UserRound className="h-4 w-4" />
              Patient
            </div>
            <PrescriptionReferenceDisplay id={prescription.patientId} kind="patient" />
          </div>
          <div className="rounded-lg bg-gray-50 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-500">
              <UserRound className="h-4 w-4" />
              Doctor
            </div>
            <PrescriptionReferenceDisplay id={prescription.doctorId} kind="doctor" />
          </div>
          <div className="rounded-lg bg-gray-50 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-500">
              <Calendar className="h-4 w-4" />
              Prescribed
            </div>
            <p className="text-sm text-gray-900">
              {formatPrescriptionDate(prescription.prescribedAt)}
            </p>
          </div>
          <div className="rounded-lg bg-gray-50 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-500">
              <Calendar className="h-4 w-4" />
              Created
            </div>
            <p className="text-sm text-gray-900">
              {formatPrescriptionDate(prescription.createdAt)}
            </p>
          </div>
        </div>

        {prescription.cancelledAt && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-medium text-red-900">
              Cancelled on {formatPrescriptionDate(prescription.cancelledAt)}
            </p>
            <p className="mt-1 text-sm text-red-800">
              {displayValue(prescription.cancellationReason)}
            </p>
          </div>
        )}
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <FileText className="h-5 w-5 text-gray-500" />
          <h2 className="text-lg font-semibold text-gray-900">Notes</h2>
        </div>
        <p className="whitespace-pre-wrap text-sm text-gray-700">
          {displayValue(prescription.notes)}
        </p>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Medicines</h2>
          <p className="text-sm text-gray-500">Read-only prescription medicine list.</p>
        </div>
        <PrescriptionMedicineTable items={prescription.items} />
      </section>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        title="Cancel this prescription?"
        message="This action cannot be undone."
        confirmText="Cancel Prescription"
        isLoading={cancelMutation.isPending}
        onCancel={() => {
          if (!cancelMutation.isPending) setIsConfirmOpen(false);
        }}
        onConfirm={() => cancelMutation.mutate()}
      />
    </div>
  );
}
