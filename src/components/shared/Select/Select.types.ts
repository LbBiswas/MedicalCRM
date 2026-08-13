import type { SelectHTMLAttributes } from 'react';

export interface SelectOption<TValue extends string = string> {
  readonly label: string;
  readonly value: TValue;
  readonly disabled?: boolean;
}

export interface SelectProps<TValue extends string = string> extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  'children'
> {
  readonly label?: string;
  readonly placeholder?: string;
  readonly error?: string;
  readonly helperText?: string;
  readonly options: readonly SelectOption<TValue>[];
}
