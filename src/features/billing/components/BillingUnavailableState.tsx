import type { ReactNode } from 'react';
import { EmptyState } from '../../../components/shared';

interface BillingUnavailableStateProps {
  readonly title: string;
  readonly description?: string;
  readonly icon?: ReactNode;
}

export function BillingUnavailableState({
  icon,
  title,
  description = 'Coming in Future Sprint',
}: BillingUnavailableStateProps) {
  return <EmptyState title={title} description={description} icon={icon} role="status" />;
}
