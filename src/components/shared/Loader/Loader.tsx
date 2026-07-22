import { forwardRef } from 'react';
import { Spinner } from '../Spinner';
import type { LoaderProps } from './Loader.types';

export const Loader = forwardRef<HTMLDivElement, LoaderProps>(
  ({ className = '', label = 'Loading', size = 'md', ...props }, ref) => (
    <div
      ref={ref}
      className={`inline-flex items-center gap-2 text-sm text-gray-600 ${className}`}
      role="status"
      aria-live="polite"
      {...props}
    >
      <Spinner size={size} label={label} />
      <span>{label}</span>
    </div>
  )
);

Loader.displayName = 'Loader';
