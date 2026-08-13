import { Loader2 } from 'lucide-react';
import { forwardRef } from 'react';
import type { SpinnerProps, SpinnerSize } from './Spinner.types';

const sizeClasses: Record<SpinnerSize, string> = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-8 w-8',
};

export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ className = '', label = 'Loading', size = 'md', ...props }, ref) => (
    <span
      ref={ref}
      role="status"
      aria-label={label}
      className={`inline-flex ${className}`}
      {...props}
    >
      <Loader2 className={`animate-spin text-blue-600 ${sizeClasses[size]}`} aria-hidden="true" />
    </span>
  )
);

Spinner.displayName = 'Spinner';
