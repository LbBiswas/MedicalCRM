import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ErrorState, Skeleton, Toast } from '../../../components/shared';
import { LABORATORY_ROUTES } from '../constants';
import { LabTestBillingMappingPanel, LabTestForm } from '../components';
import { useLabTestByCode, useUpdateLabTest } from '../hooks';
import type { CreateLabTestDto, UpdateLabTestDto } from '../types';
import { getErrorMessage } from '../utils';

export default function LabTestEditPage() {
  const { testCode = '' } = useParams();
  const navigate = useNavigate();
  const labTestQuery = useLabTestByCode(testCode);
  const updateMutation = useUpdateLabTest();
  const [errorMessage, setErrorMessage] = useState<string | undefined>();

  const handleSubmit = (payload: CreateLabTestDto | UpdateLabTestDto) => {
    updateMutation.mutate(
      { id: labTestQuery.data?.id ?? '', payload: payload as UpdateLabTestDto },
      {
        onSuccess: () => navigate(LABORATORY_ROUTES.LAB_TESTS),
        onError: (error) => setErrorMessage(getErrorMessage(error, 'Unable to update lab test')),
      }
    );
  };

  if (labTestQuery.isLoading) {
    return <Skeleton height="h-64" />;
  }

  if (labTestQuery.error || !labTestQuery.data) {
    return (
      <ErrorState
        title="Lab test unavailable"
        message={getErrorMessage(labTestQuery.error, 'Unable to load lab test')}
        onRetry={() => void labTestQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Edit Lab Test</h1>
        <p className="text-sm text-gray-500">Update the selected laboratory test definition.</p>
      </div>
      {errorMessage && (
        <Toast
          title="Update failed"
          message={errorMessage}
          variant="error"
          onClose={() => setErrorMessage(undefined)}
        />
      )}
      <LabTestForm
        mode="edit"
        initialValue={labTestQuery.data}
        loading={updateMutation.isPending}
        errorMessage={errorMessage}
        onSubmit={handleSubmit}
        onCancel={() => navigate(LABORATORY_ROUTES.LAB_TESTS)}
      />
      <LabTestBillingMappingPanel testCode={labTestQuery.data.testCode} />
    </div>
  );
}
