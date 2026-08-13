import { forwardRef } from 'react';
import type { TextareaProps, TextareaResize } from './Textarea.types';

const resizeClassName: Record<TextareaResize, string> = {
  none: 'resize-none',
  vertical: 'resize-y',
  horizontal: 'resize-x',
  both: 'resize',
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { className = '', error, helperText, id, label, resize = 'vertical', rows = 3, ...props },
    ref
  ) => {
    const textareaId = id ?? props.name;
    const descriptionId = textareaId ? `${textareaId}-description` : undefined;

    return (
      <label className="block min-w-0">
        {label && <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          className={`w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500 ${
            resizeClassName[resize]
          } ${error ? 'border-red-300' : 'border-gray-300'} ${className}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error || helperText ? descriptionId : undefined}
          {...props}
        />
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

Textarea.displayName = 'Textarea';
