import { EmptyState } from '../../../components/shared';

export function BillingPermissionDeniedState() {
  return (
    <EmptyState
      title="Permission Denied"
      description="You do not have permission to access this Billing area."
      role="alert"
    />
  );
}
