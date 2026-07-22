import { forwardRef } from 'react';
import type { EmptyStateProps } from './EmptyState.types';

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ action, className = '', description, icon, title, ...props }, ref) => (
    <div
      ref={ref}
      className={`flex flex-col items-center justify-center gap-3 px-4 py-10 text-center ${className}`}
      {...props}
    >
      {icon && <div className="text-gray-400">{icon}</div>}
      <h3 className="text-base font-semibold text-gray-900">{title}</h3>
      {description && <p className="max-w-md text-sm text-gray-600">{description}</p>}
      {action}
    </div>
  )
);

EmptyState.displayName = 'EmptyState';
