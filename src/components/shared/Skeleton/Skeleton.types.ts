import type { HTMLAttributes } from 'react';

export type SkeletonRounded = 'none' | 'sm' | 'md' | 'lg' | 'full';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  readonly width?: string;
  readonly height?: string;
  readonly rounded?: SkeletonRounded;
  readonly animate?: boolean;
}
