import { ArrowLeft, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PRESCRIPTION_PERMISSIONS, PRESCRIPTION_ROUTES } from '../../constants/prescriptions';
import { useAuth } from '../../context/useAuth';
import { hasPermission } from '../../utils/permissions';
import { getCurrentHospitalId } from '../../utils/hospitalManager';
import ErrorState from './ErrorState';
import PrescriptionForm from './PrescriptionForm';

export default function PrescriptionCreatePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canCreate = hasPermission(user, PRESCRIPTION_PERMISSIONS.CREATE);
  const hospitalId = getCurrentHospitalId() || '';

  if (!canCreate) {
    return (
      <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6">
        <ErrorState
          title="Create prescription unavailable"
          message="You do not have permission to create prescriptions."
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
            <h1 className="text-2xl font-bold text-gray-900">Create Prescription</h1>
            <p className="text-gray-600">Create a draft or issue an active prescription.</p>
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

      <PrescriptionForm
        hospitalId={hospitalId}
        onCancel={() => navigate(PRESCRIPTION_ROUTES.LIST)}
        onCreated={(prescriptionId) => navigate(`/prescriptions/${prescriptionId}`)}
      />
    </div>
  );
}
