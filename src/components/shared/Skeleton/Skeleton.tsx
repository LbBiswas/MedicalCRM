import { forwardRef } from 'react';
import type { SkeletonProps, SkeletonRounded } from './Skeleton.types';

const roundedClasses: Record<SkeletonRounded, string> = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  full: 'rounded-full',
};

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  (
    { animate = true, className = '', height = 'h-4', rounded = 'md', width = 'w-full', ...props },
    ref
  ) => (
    <div
      ref={ref}
      className={`${animate ? 'animate-pulse' : ''} bg-gray-200 ${roundedClasses[rounded]} ${width} ${height} ${className}`}
      aria-hidden="true"
      {...props}
    />
  )
);

Skeleton.displayName = 'Skeleton';
