import { describe, expect, it } from 'vitest';
import {
  BILLING_PERMISSIONS,
  BILLING_ROUTES,
  INVOICE_API_ENDPOINTS,
  INVOICE_DEFAULT_SEARCH,
  INVOICE_SORT_DIRECTIONS,
  INVOICE_SORT_FIELDS,
  invoiceQueryKeys,
  normalizeInvoiceSearchParams,
} from '..';

describe('billing invoice frontend contract', () => {
  it('uses only the frozen Sprint 4 invoice endpoints', () => {
    expect(INVOICE_API_ENDPOINTS.SEARCH).toBe('/billing/invoices/search');
    expect(INVOICE_API_ENDPOINTS.DETAIL('invoice-id')).toBe('/billing/invoices/invoice-id');
    expect(INVOICE_API_ENDPOINTS.CREATE_FROM_CHARGE_SHEET).toBe(
      '/billing/invoices/from-charge-sheet'
    );
    expect(INVOICE_API_ENDPOINTS.CANCEL('invoice-id')).toBe('/billing/invoices/invoice-id/cancel');
  });

  it('uses the frozen singular invoice permissions', () => {
    expect(BILLING_PERMISSIONS.INVOICES_SEARCH).toBe('billing.invoice.search');
    expect(BILLING_PERMISSIONS.INVOICES_READ).toBe('billing.invoice.read');
    expect(BILLING_PERMISSIONS.INVOICES_CREATE).toBe('billing.invoice.create');
    expect(BILLING_PERMISSIONS.INVOICES_CANCEL).toBe('billing.invoice.cancel');
    expect(Object.values(BILLING_PERMISSIONS)).not.toContain('billing.invoices.read');
  });

  it('defines stable invoice routes and query keys', () => {
    const params = normalizeInvoiceSearchParams();

    expect(BILLING_ROUTES.INVOICES).toBe('/billing/invoices');
    expect(BILLING_ROUTES.INVOICE_DETAIL('invoice-id')).toBe('/billing/invoices/invoice-id');
    expect(invoiceQueryKeys.all).toEqual(['billing', 'invoices']);
    expect(invoiceQueryKeys.list(params)).toEqual(['billing', 'invoices', 'list', params]);
    expect(invoiceQueryKeys.detail('invoice-id')).toEqual([
      'billing',
      'invoices',
      'detail',
      'invoice-id',
    ]);
  });

  it('normalizes invoice search params for the frozen backend contract', () => {
    expect(
      normalizeInvoiceSearchParams({
        patientId: '  patient-id  ',
        pfaId: '  pfa-id  ',
        search: '  INV-001  ',
        sortBy: INVOICE_SORT_FIELDS.INVOICE_NUMBER,
        sortDirection: INVOICE_SORT_DIRECTIONS.ASC,
      })
    ).toMatchObject({
      ...INVOICE_DEFAULT_SEARCH,
      patientId: 'patient-id',
      pfaId: 'pfa-id',
      search: 'INV-001',
      sortBy: 'invoiceNumber',
      sortDirection: 'asc',
    });
  });
});
