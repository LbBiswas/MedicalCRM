import { describe, expect, it } from 'vitest';
import { clamp, formatCurrency, isBlank, requiredString, toTitleCase } from '../utils';

describe('frontend foundation utilities', () => {
  it('formats and normalizes common values', () => {
    expect(formatCurrency(1234)).toContain('1,234');
    expect(clamp(20, 1, 10)).toBe(10);
    expect(isBlank('   ')).toBe(true);
    expect(toTitleCase('hospital billing')).toBe('Hospital Billing');
  });

  it('provides reusable zod validation helpers', () => {
    expect(requiredString('Required').safeParse('value').success).toBe(true);
    expect(requiredString('Required').safeParse('   ').success).toBe(false);
  });
});
