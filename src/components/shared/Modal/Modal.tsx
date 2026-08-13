import { X } from 'lucide-react';
import { forwardRef, useEffect, useId, useRef } from 'react';
import type { ModalProps } from './Modal.types';

export const Modal = forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      children,
      className = '',
      closeOnEscape = true,
      description,
      footer,
      onClose,
      open,
      title,
      ...props
    },
    ref
  ) => {
    const titleId = useId();
    const descriptionId = useId();
    const closeButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
      if (!open) {
        return undefined;
      }

      const previousElement =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      closeButtonRef.current?.focus();

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && closeOnEscape) {
          onClose();
        }
      };

      document.addEventListener('keydown', handleKeyDown);

      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        previousElement?.focus();
      };
    }, [closeOnEscape, onClose, open]);

    if (!open) {
      return null;
    }

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        role="presentation"
      >
        <section
          ref={ref}
          aria-modal="true"
          role="dialog"
          aria-labelledby={titleId}
          aria-describedby={description ? descriptionId : undefined}
          className={`max-h-[90vh] w-full max-w-lg overflow-hidden rounded-lg bg-white shadow-xl ${className}`}
          {...props}
        >
          <header className="flex items-start justify-between gap-4 border-b border-gray-200 px-4 py-3">
            <div>
              <h2 id={titleId} className="text-lg font-semibold text-gray-900">
                {title}
              </h2>
              {description && (
                <p id={descriptionId} className="mt-1 text-sm text-gray-600">
                  {description}
                </p>
              )}
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className="rounded-md p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </header>
          <div className="max-h-[65vh] overflow-y-auto p-4">{children}</div>
          {footer && <footer className="border-t border-gray-200 px-4 py-3">{footer}</footer>}
        </section>
      </div>
    );
  }
);

Modal.displayName = 'Modal';
