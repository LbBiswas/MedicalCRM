import { describe, expect, it } from 'vitest';
import {
  billingModuleConfig,
  BILLING_FEATURE_KEYS,
  BILLING_MODULE_KEY,
  BILLING_PERMISSIONS,
} from '..';

describe('billing module foundation', () => {
  it('registers the billing module metadata with approved Phase A and Phase B workflows enabled', () => {
    expect(billingModuleConfig.key).toBe(BILLING_MODULE_KEY);
    expect(billingModuleConfig.requiredPermission).toBe(BILLING_PERMISSIONS.READ);
    expect(
      billingModuleConfig.features.every((feature) =>
        feature.requiredPermission.startsWith('billing.')
      )
    ).toBe(true);
    expect(
      billingModuleConfig.features
        .filter((feature) => feature.enabled)
        .map((feature) => feature.key)
    ).toEqual([
      BILLING_FEATURE_KEYS.ROOT,
      BILLING_FEATURE_KEYS.PATIENT_ACCOUNTS,
      BILLING_FEATURE_KEYS.CHARGE_SHEETS,
      BILLING_FEATURE_KEYS.INVOICES,
      BILLING_FEATURE_KEYS.PAYMENTS,
      BILLING_FEATURE_KEYS.ALLOCATIONS,
      BILLING_FEATURE_KEYS.RECEIPTS,
      BILLING_FEATURE_KEYS.REFUNDS,
      BILLING_FEATURE_KEYS.LEDGER,
    ]);
  });
});
