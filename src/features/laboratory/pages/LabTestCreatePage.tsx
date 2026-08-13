import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Toast } from '../../../components/shared';
import { LABORATORY_ROUTES } from '../constants';
import { LabTestForm } from '../components';
import { useCreateLabTest } from '../hooks';
import type { CreateLabTestDto, UpdateLabTestDto } from '../types';
import { getErrorMessage } from '../utils';

export default function LabTestCreatePage() {
  const navigate = useNavigate();
  const createMutation = useCreateLabTest();
  const [errorMessage, setErrorMessage] = useState<string | undefined>();

  const handleSubmit = (payload: CreateLabTestDto | UpdateLabTestDto) => {
    createMutation.mutate(payload as CreateLabTestDto, {
      onSuccess: () => navigate(LABORATORY_ROUTES.LAB_TESTS),
      onError: (error) => setErrorMessage(getErrorMessage(error, 'Unable to create lab test')),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Create Lab Test</h1>
        <p className="text-sm text-gray-500">
          Create a laboratory test definition for future orders.
        </p>
      </div>
      {errorMessage && (
        <Toast
          title="Create failed"
          message={errorMessage}
          variant="error"
          onClose={() => setErrorMessage(undefined)}
        />
      )}
      <LabTestForm
        mode="create"
        loading={createMutation.isPending}
        errorMessage={errorMessage}
        onSubmit={handleSubmit}
        onCancel={() => navigate(LABORATORY_ROUTES.LAB_TESTS)}
      />
    </div>
  );
}
