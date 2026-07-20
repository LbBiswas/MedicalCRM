import type { NumberGenerationInput, NumberSequenceValue } from "./number-generator.types";

export interface NumberSequenceRepository {
  increment(input: Required<NumberGenerationInput>): Promise<NumberSequenceValue>;
}
