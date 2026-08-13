import { AlertCircle } from 'lucide-react';
import { forwardRef } from 'react';
import { Button } from '../Button';
import type { ErrorStateProps } from './ErrorState.types';

export const ErrorState = forwardRef<HTMLDivElement, ErrorStateProps>(
  (
    { className = '', description, icon, message, onRetry, retryLabel = 'Retry', title, ...props },
    ref
  ) => {
    const body = description ?? message;

    return (
      <div
        ref={ref}
        className={`flex flex-col items-center justify-center gap-3 px-4 py-10 text-center ${className}`}
        role="alert"
        {...props}
      >
        <div className="text-red-500">
          {icon ?? <AlertCircle className="h-8 w-8" aria-hidden="true" />}
        </div>
        <h3 className="text-base font-semibold text-gray-900">{title}</h3>
        {body && <p className="max-w-md text-sm text-gray-600">{body}</p>}
        {onRetry && <Button onClick={onRetry}>{retryLabel}</Button>}
      </div>
    );
  }
);

ErrorState.displayName = 'ErrorState';
