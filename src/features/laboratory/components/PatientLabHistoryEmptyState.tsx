import { EmptyState } from '../../../components/shared';

export function PatientLabHistoryEmptyState() {
  return (
    <EmptyState
      title="No laboratory history found"
      description="Verified and published laboratory results for this patient will appear here."
    />
  );
}
