import type { ReactNode } from 'react';

export interface TabItem<TValue extends string = string> {
  readonly value: TValue;
  readonly label: ReactNode;
  readonly content: ReactNode;
  readonly disabled?: boolean;
}

export interface TabsProps<TValue extends string = string> {
  readonly items: readonly TabItem<TValue>[];
  readonly value?: TValue;
  readonly defaultValue?: TValue;
  readonly onValueChange?: (value: TValue) => void;
  readonly className?: string;
  readonly 'data-testid'?: string;
}
