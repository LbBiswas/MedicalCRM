import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { PRESCRIPTION_PERMISSIONS, PRESCRIPTION_ROUTES } from '../../constants/prescriptions';
import { useAuth } from '../../context/useAuth';
import { getPatientPrescriptionHistory, getPrescription } from '../../services/api';
import { queryKeys } from '../../services/queryKeys';
import { hasPermission } from '../../utils/permissions';
import ErrorState from './ErrorState';
import LoadingSkeleton from './LoadingSkeleton';
import PrescriptionDetails from './PrescriptionDetails';
import PrescriptionTable from './PrescriptionTable';

function errorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  if (error instanceof Error) return error.message;
  return 'Unable to load prescription information';
}

export default function PrescriptionDetailsPage() {
  const { id, patientId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canRead = hasPermission(user, PRESCRIPTION_PERMISSIONS.READ);
  const isHistoryRoute = Boolean(patientId);

  const prescriptionQuery = useQuery({
    queryKey: id ? queryKeys.prescriptions.detail(id) : queryKeys.prescriptions.details(),
    queryFn: () => getPrescription(id ?? ''),
    enabled: canRead && Boolean(id) && !isHistoryRoute,
    retry: false,
  });

  const historyQuery = useQuery({
    queryKey: patientId
      ? queryKeys.prescriptions.patient(patientId, { page: 0, size: 20 })
      : queryKeys.prescriptions.patient('', { page: 0, size: 20 }),
    queryFn: () => getPatientPrescriptionHistory(patientId ?? '', { page: 0, size: 20 }),
    enabled: canRead && Boolean(patientId) && isHistoryRoute,
    retry: false,
  });

  if (!canRead) {
    return (
      <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6">
        <ErrorState
          title="Prescription unavailable"
          message="You do not have permission to view prescriptions."
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100">
            <FileText className="h-5 w-5 text-blue-600" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-gray-900">
              {isHistoryRoute ? 'Prescription History' : 'Prescription Details'}
            </h1>
            <p className="text-gray-600">
              {isHistoryRoute
                ? 'Read-only patient prescription history.'
                : 'Read-only prescription information.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate(PRESCRIPTION_ROUTES.LIST)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 sm:w-auto"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Prescriptions
        </button>
      </div>

      {isHistoryRoute ? (
        <section className="space-y-4">
          {historyQuery.isLoading ? (
            <LoadingSkeleton rows={5} columns={6} label="Loading prescription history" />
          ) : historyQuery.isError ? (
            <ErrorState
              title="Failed to load prescription history"
              message={errorMessage(historyQuery.error)}
              onRetry={() => {
                void historyQuery.refetch();
              }}
            />
          ) : historyQuery.data?.content.length === 0 ? (
            <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-gray-500">
              No prescriptions found for this patient.
            </div>
          ) : (
            <PrescriptionTable prescriptions={historyQuery.data?.content ?? []} canRead={canRead} />
          )}
        </section>
      ) : (
        <section>
          {prescriptionQuery.isLoading ? (
            <LoadingSkeleton rows={5} columns={4} label="Loading prescription details" />
          ) : prescriptionQuery.isError ? (
            <ErrorState
              title="Failed to load prescription"
              message={errorMessage(prescriptionQuery.error)}
              onRetry={() => {
                void prescriptionQuery.refetch();
              }}
            />
          ) : prescriptionQuery.data ? (
            <PrescriptionDetails prescription={prescriptionQuery.data} />
          ) : (
            <ErrorState
              title="Prescription not found"
              message="The requested prescription could not be found."
            />
          )}
        </section>
      )}
    </div>
  );
}
