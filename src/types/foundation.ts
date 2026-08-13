export interface SelectOption<TValue extends string = string> {
  readonly label: string;
  readonly value: TValue;
}

export interface PageMetadata {
  readonly description?: string;
  readonly title: string;
}
