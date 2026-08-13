import { describe, expect, it } from 'vitest';
import { BILLING_CATALOG_DEFAULT_SEARCH } from '../constants';
import { normalizeBillingServiceSearchParams } from '../hooks';
import { formatCatalogCurrency, getApprovalStatusVariant, getCatalogStatusVariant } from '../utils';

describe('billing catalog management frontend foundation', () => {
  it('normalizes search parameters without exposing internal identifiers', () => {
    expect(
      normalizeBillingServiceSearchParams({ search: '  MRI  ', category: ' radiology ' })
    ).toEqual({
      ...BILLING_CATALOG_DEFAULT_SEARCH,
      search: 'MRI',
      category: 'RADIOLOGY',
      status: undefined,
    });
  });

  it('formats catalog prices through the configured display convention', () => {
    expect(formatCatalogCurrency(3500)).toContain('3,500.00');
  });

  it('maps foundation statuses to supported badge variants', () => {
    expect(getCatalogStatusVariant('DRAFT')).toBe('warning');
    expect(getCatalogStatusVariant('ACTIVE')).toBe('success');
    expect(getApprovalStatusVariant('DRAFT')).toBe('warning');
    expect(getApprovalStatusVariant('APPROVED')).toBe('success');
  });
});
