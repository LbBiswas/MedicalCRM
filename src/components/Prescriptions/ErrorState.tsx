import { AlertCircle } from 'lucide-react';

interface ErrorStateProps {
  title: string;
  message: string;
  onRetry?: () => void;
}

export default function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4" role="alert">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start">
          <AlertCircle
            className="w-5 h-5 text-red-600 mr-3 mt-0.5 flex-shrink-0"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-sm font-semibold text-red-900">{title}</h2>
            <p className="text-sm text-red-800 mt-1">{message}</p>
          </div>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="shrink-0 text-sm font-medium text-red-700 hover:text-red-900 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 rounded"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
