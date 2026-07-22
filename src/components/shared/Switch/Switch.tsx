import { forwardRef } from 'react';
import type { KeyboardEvent } from 'react';
import type { SwitchProps } from './Switch.types';

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      checked,
      className = '',
      description,
      disabled,
      label,
      loading,
      onCheckedChange,
      onClick,
      onKeyDown,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const toggle = () => {
      if (!isDisabled) {
        onCheckedChange(!checked);
      }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggle();
      }
      onKeyDown?.(event);
    };

    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-busy={loading || undefined}
        disabled={isDisabled}
        className={`inline-flex items-center gap-3 text-left disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
        onClick={(event) => {
          toggle();
          onClick?.(event);
        }}
        onKeyDown={handleKeyDown}
        {...props}
      >
        <span
          className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors focus-within:outline-none ${
            checked ? 'bg-blue-600' : 'bg-gray-300'
          }`}
          aria-hidden="true"
        >
          <span
            className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
              checked ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </span>
        {(label || description) && (
          <span className="text-sm">
            {label && <span className="block font-medium text-gray-700">{label}</span>}
            {description && <span className="block text-gray-500">{description}</span>}
          </span>
        )}
      </button>
    );
  }
);

Switch.displayName = 'Switch';
