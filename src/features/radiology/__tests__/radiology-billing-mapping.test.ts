import { describe, expect, it } from 'vitest';
import { validateRadiologyBillingMappingForm } from '../utils/billingMapping';

describe('Radiology billing mapping validation', () => {
  it('requires an approved billing service version selection', () => {
    expect(
      validateRadiologyBillingMappingForm({
        billingServiceVersionSelected: false,
        effectiveFrom: '2026-08-11',
      })
    ).toBe('Select an approved billing service version.');
  });

  it('requires an effective from date', () => {
    expect(
      validateRadiologyBillingMappingForm({
        billingServiceVersionSelected: true,
        effectiveFrom: '',
      })
    ).toBe('Effective From is required.');
  });

  it('rejects effective to before effective from', () => {
    expect(
      validateRadiologyBillingMappingForm({
        billingServiceVersionSelected: true,
        effectiveFrom: '2026-08-11',
        effectiveTo: '2026-08-10',
      })
    ).toBe('Effective To must be greater than or equal to Effective From.');
  });

  it('accepts a valid billing mapping configuration', () => {
    expect(
      validateRadiologyBillingMappingForm({
        billingServiceVersionSelected: true,
        effectiveFrom: '2026-08-11',
        effectiveTo: '2026-08-12',
      })
    ).toBeNull();
  });
});
