import type { ReactNode } from 'react';

export interface BreadcrumbItem {
  readonly label: ReactNode;
  readonly href?: string;
  readonly icon?: ReactNode;
}

export interface BreadcrumbProps {
  readonly items: readonly BreadcrumbItem[];
  readonly separator?: ReactNode;
  readonly className?: string;
  readonly 'data-testid'?: string;
}
