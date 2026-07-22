import type { InputHTMLAttributes } from 'react';

export interface RadioOption<TValue extends string = string> {
  readonly label: string;
  readonly value: TValue;
  readonly description?: string;
  readonly disabled?: boolean;
}

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  readonly label: string;
  readonly description?: string;
  readonly error?: string;
}

export interface RadioGroupProps<TValue extends string = string> {
  readonly name: string;
  readonly value?: TValue;
  readonly options: readonly RadioOption<TValue>[];
  readonly onChange: (value: TValue) => void;
  readonly label?: string;
  readonly description?: string;
  readonly error?: string;
  readonly disabled?: boolean;
  readonly required?: boolean;
  readonly className?: string;
  readonly 'data-testid'?: string;
}
