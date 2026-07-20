import type { NUMBER_SEQUENCE_ENTITIES } from "./number-generator.constants";

export type NumberSequenceEntity =
  (typeof NUMBER_SEQUENCE_ENTITIES)[keyof typeof NUMBER_SEQUENCE_ENTITIES];

export interface NumberGenerationInput {
  readonly hospitalId: string;
  readonly entityType: NumberSequenceEntity;
  readonly prefix: string;
  readonly year?: number;
}

export interface NumberSequenceValue {
  readonly currentValue: number;
}
