import type { ReactNode } from 'react';
import { WalletCards } from 'lucide-react';
import { BillingModuleShell } from './BillingModuleShell';
import { BillingUnavailableState } from './BillingUnavailableState';

interface BillingPlaceholderPageProps {
  readonly title: string;
  readonly description?: string;
  readonly icon?: ReactNode;
}

export function BillingPlaceholderPage({
  description,
  icon = <WalletCards className="h-10 w-10" aria-hidden="true" />,
  title,
}: BillingPlaceholderPageProps) {
  return (
    <BillingModuleShell title={title} description={description}>
      <BillingUnavailableState title={title} icon={icon} />
    </BillingModuleShell>
  );
}
