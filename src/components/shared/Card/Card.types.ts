import type { HTMLAttributes } from 'react';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  readonly bordered?: boolean;
  readonly shadow?: boolean;
  readonly padding?: CardPadding;
}

export type CardSectionProps = HTMLAttributes<HTMLDivElement>;
