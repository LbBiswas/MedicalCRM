import type { HTMLAttributes, ReactNode } from 'react';

export interface ErrorStateProps extends HTMLAttributes<HTMLDivElement> {
  readonly icon?: ReactNode;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly message?: ReactNode;
  readonly retryLabel?: string;
  readonly onRetry?: () => void;
}
