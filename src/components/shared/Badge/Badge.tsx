import { forwardRef } from 'react';
import type { BadgeProps, BadgeSize, BadgeVariant } from './Badge.types';

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-gray-100 text-gray-700',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-yellow-100 text-yellow-800',
  danger: 'bg-red-100 text-red-700',
  info: 'bg-blue-100 text-blue-700',
  outline: 'border border-gray-300 bg-white text-gray-700',
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    { children, className = '', rounded = true, size = 'sm', variant = 'default', ...props },
    ref
  ) => (
    <span
      ref={ref}
      className={`inline-flex items-center font-medium ${rounded ? 'rounded-full' : 'rounded-md'} ${
        variantClasses[variant]
      } ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
);

Badge.displayName = 'Badge';
