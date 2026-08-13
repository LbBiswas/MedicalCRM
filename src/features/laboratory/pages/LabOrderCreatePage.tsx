import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, ErrorState, Toast } from '../../../components/shared';
import { useAuth } from '../../../context/useAuth';
import { getCurrentHospitalId } from '../../../utils/hospitalManager';
import { LABORATORY_ROUTES } from '../constants';
import { LabOrderForm } from '../components';
import { useCreateLabOrder } from '../hooks';
import type { CreateLabOrderDto } from '../types';
import { getErrorMessage } from '../utils';

const getPrimaryHospitalId = (userHospitalId: string | undefined) =>
  userHospitalId ?? getCurrentHospitalId();

export default function LabOrderCreatePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const createMutation = useCreateLabOrder();
  const [toast, setToast] = useState<{
    readonly title: string;
    readonly message?: string;
    readonly variant: 'success' | 'error';
  } | null>(null);
  const hospitalId = useMemo(() => getPrimaryHospitalId(user?.hospitals?.[0]?.hospitalId), [user]);

  const submit = (payload: CreateLabOrderDto) => {
    createMutation.mutate(payload, {
      onSuccess: (created) => {
        setToast({ title: 'Lab order created', variant: 'success' });
        navigate(LABORATORY_ROUTES.LAB_ORDER_DETAILS(created.orderNumber));
      },
      onError: (error) => {
        setToast({
          title: 'Unable to create lab order',
          message: getErrorMessage(error, 'Request failed'),
          variant: 'error',
        });
      },
    });
  };

  if (!hospitalId) {
    return (
      <ErrorState
        title="Hospital context unavailable"
        message="Select a hospital before creating a lab order."
        action={
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate(LABORATORY_ROUTES.LAB_ORDERS)}
          >
            Back to Lab Orders
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Create Lab Order</h1>
        <p className="text-sm text-gray-500">
          Create a laboratory order using the approved test catalog.
        </p>
      </div>

      {toast && (
        <Toast
          title={toast.title}
          message={toast.message}
          variant={toast.variant}
          onClose={() => setToast(null)}
        />
      )}

      <LabOrderForm
        hospitalId={hospitalId}
        loading={createMutation.isPending}
        errorMessage={
          createMutation.error
            ? getErrorMessage(createMutation.error, 'Unable to create lab order')
            : undefined
        }
        onCancel={() => navigate(LABORATORY_ROUTES.LAB_ORDERS)}
        onSubmit={submit}
      />
    </div>
  );
}
