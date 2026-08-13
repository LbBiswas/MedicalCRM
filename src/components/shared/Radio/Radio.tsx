import { forwardRef } from 'react';
import type { ChangeEvent } from 'react';
import type { RadioGroupProps, RadioProps } from './Radio.types';

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ className = '', description, error, id, label, ...props }, ref) => {
    const radioId = id ?? props.value?.toString();
    const descriptionId = radioId ? `${radioId}-description` : undefined;

    return (
      <label className="inline-flex items-start gap-2 text-sm text-gray-700">
        <input
          ref={ref}
          id={radioId}
          type="radio"
          className={`mt-0.5 h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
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
    );
  }
);

Radio.displayName = 'Radio';

export function RadioGroup<TValue extends string = string>({
  className = '',
  description,
  disabled,
  error,
  label,
  name,
  onChange,
  options,
  required,
  value,
  'data-testid': dataTestId,
}: RadioGroupProps<TValue>) {
  const descriptionId = `${name}-description`;
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value as TValue);
  };

  return (
    <fieldset
      className={`space-y-2 ${className}`}
      aria-describedby={description || error ? descriptionId : undefined}
      data-testid={dataTestId}
    >
      {label && (
        <legend className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="ml-1 text-red-600">*</span>}
        </legend>
      )}
      {description && !error && (
        <p id={descriptionId} className="text-sm text-gray-500">
          {description}
        </p>
      )}
      <div className="space-y-2">
        {options.map((option) => (
          <Radio
            key={option.value}
            name={name}
            value={option.value}
            checked={value === option.value}
            disabled={disabled || option.disabled}
            required={required}
            label={option.label}
            description={option.description}
            onChange={handleChange}
          />
        ))}
      </div>
      {error && (
        <p id={descriptionId} className="text-sm text-red-600">
          {error}
        </p>
      )}
    </fieldset>
  );
}
