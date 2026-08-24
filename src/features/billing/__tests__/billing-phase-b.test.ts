import { describe, expect, it } from 'vitest';
import {
  CHARGE_SHEET_DEFAULT_SEARCH,
  CHARGE_SHEET_SORT_DIRECTIONS,
  CHARGE_SHEET_SORT_FIELDS,
  BILLING_PERMISSIONS,
  BILLING_ROUTES,
  billingModuleConfig,
  billingNavigationItems,
  chargeSheetQueryKeys,
  normalizeChargeSheetSearchParams,
} from '..';

describe('billing module phase b shell', () => {
  it('defines route paths for the approved placeholder pages', () => {
    expect(BILLING_ROUTES.ROOT).toBe('/billing');
    expect(BILLING_ROUTES.WORKSPACE).toBe('/billing/workspace');
    expect(BILLING_ROUTES.PATIENT_ACCOUNTS).toBe('/billing/patient-financial-accounts');
    expect(BILLING_ROUTES.PATIENT_ACCOUNT_DETAIL('pfa-id')).toBe(
      '/billing/patient-financial-accounts/pfa-id'
    );
    expect(BILLING_ROUTES.CHARGE_SHEETS).toBe('/billing/charge-sheets');
    expect(BILLING_ROUTES.CHARGE_SHEET_DETAIL('sheet-id')).toBe('/billing/charge-sheets/sheet-id');
    expect(BILLING_ROUTES.SERVICES).toBe('/billing/services');
    expect(BILLING_ROUTES.SERVICES_RADIOLOGY).toBe('/billing/services/radiology');
    expect(BILLING_ROUTES.SERVICES_LABORATORY).toBe('/billing/services/laboratory');
    expect(BILLING_ROUTES.INVOICES).toBe('/billing/invoices');
    expect(BILLING_ROUTES.INVOICE_DETAIL('invoice-id')).toBe('/billing/invoices/invoice-id');
    expect(BILLING_ROUTES.PAYMENTS).toBe('/billing/payments');
    expect(BILLING_ROUTES.ALLOCATIONS).toBe('/billing/allocations');
    expect(BILLING_ROUTES.ALLOCATION_DETAIL('allocation-id')).toBe(
      '/billing/allocations/allocation-id'
    );
    expect(BILLING_ROUTES.RECEIPTS).toBe('/billing/receipts');
    expect(BILLING_ROUTES.REFUNDS).toBe('/billing/refunds');
    expect(BILLING_ROUTES.REFUND_DETAIL('refund-id')).toBe('/billing/refunds/refund-id');
    expect(BILLING_ROUTES.LEDGER).toBe('/billing/ledger');
    expect(BILLING_ROUTES.LEDGER_DETAIL('ledger-id')).toBe('/billing/ledger/ledger-id');
    expect(BILLING_ROUTES.ADJUSTMENTS).toBe('/billing/adjustments');
  });

  it('enables frozen billing navigation entries through Sprint 5 scope', () => {
    expect(billingNavigationItems).toHaveLength(billingModuleConfig.features.length);
    expect(billingNavigationItems[0].permission).toBe(BILLING_PERMISSIONS.READ);
    expect(billingNavigationItems[0].enabled).toBe(true);
    expect(billingNavigationItems[1].permission).toBe(BILLING_PERMISSIONS.READ);
    expect(billingNavigationItems[1].enabled).toBe(true);
    expect(billingNavigationItems[2].permission).toBe(BILLING_PERMISSIONS.PATIENT_ACCOUNTS_READ);
    expect(billingNavigationItems[2].enabled).toBe(true);
    expect(billingNavigationItems[3].permission).toBe('billing.charge-sheet.read');
    expect(billingNavigationItems[3].enabled).toBe(true);
    expect(billingNavigationItems[4].permission).toBe(BILLING_PERMISSIONS.SERVICES_READ);
    expect(billingNavigationItems[4].enabled).toBe(true);
    expect(billingNavigationItems[5].permission).toBe(BILLING_PERMISSIONS.SERVICES_READ);
    expect(billingNavigationItems[5].enabled).toBe(true);
    expect(billingNavigationItems[6].permission).toBe(BILLING_PERMISSIONS.SERVICES_READ);
    expect(billingNavigationItems[6].enabled).toBe(true);
    expect(billingNavigationItems[7].permission).toBe(BILLING_PERMISSIONS.INVOICES_SEARCH);
    expect(billingNavigationItems[7].enabled).toBe(true);
    expect(billingNavigationItems[8].permission).toBe(BILLING_PERMISSIONS.PAYMENTS_SEARCH);
    expect(billingNavigationItems[8].enabled).toBe(true);
    expect(billingNavigationItems[9].permission).toBe(BILLING_PERMISSIONS.ALLOCATIONS_SEARCH);
    expect(billingNavigationItems[9].enabled).toBe(true);
    expect(billingNavigationItems[10].permission).toBe(BILLING_PERMISSIONS.RECEIPTS_SEARCH);
    expect(billingNavigationItems[10].enabled).toBe(true);
    expect(billingNavigationItems[11].permission).toBe(BILLING_PERMISSIONS.REFUNDS_SEARCH);
    expect(billingNavigationItems[11].enabled).toBe(true);
    expect(billingNavigationItems[12].permission).toBe(BILLING_PERMISSIONS.LEDGER_READ);
    expect(billingNavigationItems[12].enabled).toBe(true);
    expect(billingNavigationItems.slice(13).every((item) => item.enabled === false)).toBe(true);
    expect(billingNavigationItems.every((item) => item.permission.startsWith('billing.'))).toBe(
      true
    );
  });

  it('normalizes charge sheet search params for the verified backend contract', () => {
    expect(
      normalizeChargeSheetSearchParams({ search: '  CS-1  ', patientId: '  patient-id  ' })
    ).toMatchObject({
      ...CHARGE_SHEET_DEFAULT_SEARCH,
      patientId: 'patient-id',
      search: 'CS-1',
    });

    expect(
      normalizeChargeSheetSearchParams({
        sortBy: CHARGE_SHEET_SORT_FIELDS.CHARGE_SHEET_NUMBER,
        sortDirection: CHARGE_SHEET_SORT_DIRECTIONS.ASC,
      })
    ).toMatchObject({
      sortBy: 'chargeSheetNumber',
      sortDirection: 'asc',
    });
  });

  it('defines stable charge sheet query keys', () => {
    const params = normalizeChargeSheetSearchParams();

    expect(chargeSheetQueryKeys.all).toEqual(['billing', 'chargeSheets']);
    expect(chargeSheetQueryKeys.list(params)).toEqual(['billing', 'chargeSheets', 'list', params]);
    expect(chargeSheetQueryKeys.detail('sheet-id')).toEqual([
      'billing',
      'chargeSheets',
      'detail',
      'sheet-id',
    ]);
  });
});
