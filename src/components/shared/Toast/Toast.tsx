import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { forwardRef } from 'react';
import type { ToastProps, ToastVariant } from './Toast.types';

const variantClasses: Record<ToastVariant, string> = {
  success: 'border-green-200 bg-green-50 text-green-900',
  error: 'border-red-200 bg-red-50 text-red-900',
  warning: 'border-yellow-200 bg-yellow-50 text-yellow-900',
  info: 'border-blue-200 bg-blue-50 text-blue-900',
};

const iconClasses: Record<ToastVariant, string> = {
  success: 'text-green-600',
  error: 'text-red-600',
  warning: 'text-yellow-700',
  info: 'text-blue-600',
};

const icons: Record<ToastVariant, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

export const Toast = forwardRef<HTMLDivElement, ToastProps>(
  ({ className = '', message, onClose, title, variant = 'info', ...props }, ref) => {
    const Icon = icons[variant];

    return (
      <div
        ref={ref}
        role="status"
        className={`flex max-w-sm items-start gap-3 rounded-lg border p-4 shadow-sm ${variantClasses[variant]} ${className}`}
        {...props}
      >
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconClasses[variant]}`} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{title}</p>
          {message && <p className="mt-1 text-sm opacity-90">{message}</p>}
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 opacity-70 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Close notification"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    );
  }
);

Toast.displayName = 'Toast';
