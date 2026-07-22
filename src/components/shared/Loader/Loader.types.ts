import type { HTMLAttributes } from 'react';

export type LoaderSize = 'sm' | 'md' | 'lg';

export interface LoaderProps extends HTMLAttributes<HTMLDivElement> {
  readonly size?: LoaderSize;
  readonly label?: string;
}
