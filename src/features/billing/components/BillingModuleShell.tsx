import type { ReactNode } from 'react';
import { Card, CardBody, CardHeader } from '../../../components/shared';

interface BillingModuleShellProps {
  readonly title: string;
  readonly description?: string;
  readonly children: ReactNode;
}

export function BillingModuleShell({ children, description, title }: BillingModuleShellProps) {
  const headingId = `billing-page-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  return (
    <section className="space-y-6" aria-labelledby={headingId}>
      <div>
        <p className="text-sm font-medium text-blue-700">Billing</p>
        <h2 id={headingId} className="mt-1 text-2xl font-bold text-gray-900">
          {title}
        </h2>
        {description && <p className="mt-2 max-w-3xl text-sm text-gray-600">{description}</p>}
      </div>

      <Card padding="none" shadow aria-label={`${title} content`}>
        <CardHeader className="px-6 pt-5">
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
        </CardHeader>
        <CardBody className="px-6 pb-6">{children}</CardBody>
      </Card>
    </section>
  );
}
