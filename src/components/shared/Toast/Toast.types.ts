import type { HTMLAttributes, ReactNode } from 'react';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  readonly variant?: ToastVariant;
  readonly title: ReactNode;
  readonly message?: ReactNode;
  readonly onClose?: () => void;
}
