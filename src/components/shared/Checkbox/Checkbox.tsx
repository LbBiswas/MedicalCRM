import { forwardRef } from 'react';
import type { CheckboxProps } from './Checkbox.types';

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className = '', description, error, id, label, ...props }, ref) => {
    const checkboxId = id ?? props.name;
    const descriptionId = checkboxId ? `${checkboxId}-description` : undefined;

    return (
      <div>
        <label className="inline-flex items-start gap-2 text-sm text-gray-700">
          <input
            ref={ref}
            id={checkboxId}
            type="checkbox"
            className={`mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
            aria-invalid={Boolean(error)}
            aria-describedby={description || error ? descriptionId : undefined}
            {...props}
          />
          <span>
            <span className="block font-medium">{label}</span>
            {(description || error) && descriptionId && (
              <span
                id={descriptionId}
                className={`block ${error ? 'text-red-600' : 'text-gray-500'}`}
              >
                {error ?? description}
              </span>
            )}
          </span>
        </label>
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';
