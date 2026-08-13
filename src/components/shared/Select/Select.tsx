import { forwardRef } from 'react';
import type { SelectProps } from './Select.types';

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = '', error, helperText, id, label, options, placeholder, ...props }, ref) => {
    const selectId = id ?? props.name;
    const descriptionId = selectId ? `${selectId}-description` : undefined;

    return (
      <label className="block min-w-0">
        {label && <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>}
        <select
          ref={ref}
          id={selectId}
          className={`w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500 ${
            error ? 'border-red-300' : 'border-gray-300'
          } ${className}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error || helperText ? descriptionId : undefined}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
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

Select.displayName = 'Select';
