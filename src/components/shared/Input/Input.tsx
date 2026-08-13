import { forwardRef } from 'react';
import type { InputProps } from './Input.types';

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', error, helperText, id, label, prefix, suffix, ...props }, ref) => {
    const inputId = id ?? props.name;
    const descriptionId = inputId ? `${inputId}-description` : undefined;

    return (
      <label className="block min-w-0">
        {label && <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>}
        <span className="relative block">
          {prefix && (
            <span className="absolute inset-y-0 left-3 flex items-center text-gray-500">
              {prefix}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500 ${
              prefix ? 'pl-9' : ''
            } ${suffix ? 'pr-9' : ''} ${error ? 'border-red-300' : 'border-gray-300'} ${className}`}
            aria-invalid={Boolean(error)}
            aria-describedby={error || helperText ? descriptionId : undefined}
            {...props}
          />
          {suffix && (
            <span className="absolute inset-y-0 right-3 flex items-center text-gray-500">
              {suffix}
            </span>
          )}
        </span>
        {(error || helperText) && descriptionId && (
          <p
            id={descriptionId}
            className={`mt-1 text-sm ${error ? 'text-red-600' : 'text-gray-500'}`}
          >
            {error ?? helperText}
          </p>
        )}
      </label>
    );
  }
);

Input.displayName = 'Input';
