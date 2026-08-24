import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { BillingLayout } from '../layouts';
import {
  BillingHomePage,
  FinancialAdjustmentsPlaceholderPage,
  PaymentsPlaceholderPage,
  ReceiptsPlaceholderPage,
} from '../pages';
import { BILLING_ROUTES, billingNavigationItems } from '..';

vi.mock('../hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../hooks')>();
  const emptyQuery = {
    data: { content: [], page: 0, size: 5, totalElements: 0, totalPages: 0 },
    error: null,
    isError: false,
    isLoading: false,
    refetch: vi.fn(),
  };

  return {
    ...actual,
    useLedgers: () => emptyQuery,
    usePayments: () => emptyQuery,
    usePfaNumberMap: () => ({}),
    useRefunds: () => emptyQuery,
  };
});

vi.mock('../../../hooks/usePermission', () => ({
  useAnyPermission: () => true,
  usePermission: () => true,
}));

const placeholderPages = [
  ['Payments', <PaymentsPlaceholderPage />],
  ['Receipts', <ReceiptsPlaceholderPage />],
  ['Financial Adjustments', <FinancialAdjustmentsPlaceholderPage />],
] as const;

describe('billing module phase c presentation foundation', () => {
  it('renders the billing layout as an accessible module landmark', () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[BILLING_ROUTES.ROOT]}>
          <Routes>
            <Route path="/billing" element={<BillingLayout />}>
              <Route index element={<BillingHomePage />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );

    expect(screen.getByRole('main', { name: /billing module/i })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Billing Workspace', level: 2 })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Financial Ledger' })).toBeInTheDocument();
  });

  it.each(placeholderPages)('renders the %s placeholder consistently', (title, page) => {
    render(page);

    expect(screen.getByRole('heading', { name: title, level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Coming in Future Sprint');
  });

  it('keeps navigation entries aligned with registered route constants', () => {
    const navigationPaths = billingNavigationItems.map((item) => item.path);

    expect(navigationPaths).toEqual([
      BILLING_ROUTES.ROOT,
      BILLING_ROUTES.WORKSPACE,
      BILLING_ROUTES.PATIENT_ACCOUNTS,
      BILLING_ROUTES.CHARGE_SHEETS,
      BILLING_ROUTES.SERVICES,
      BILLING_ROUTES.SERVICES_RADIOLOGY,
      BILLING_ROUTES.SERVICES_LABORATORY,
      BILLING_ROUTES.INVOICES,
      BILLING_ROUTES.PAYMENTS,
      BILLING_ROUTES.ALLOCATIONS,
      BILLING_ROUTES.RECEIPTS,
      BILLING_ROUTES.REFUNDS,
      BILLING_ROUTES.LEDGER,
      BILLING_ROUTES.ADJUSTMENTS,
    ]);
  });

  it('keeps deferred workflow navigation entries unavailable after Sprint 5 activation', () => {
    const activePhasePaths = new Set<string>([
      BILLING_ROUTES.ROOT,
      BILLING_ROUTES.WORKSPACE,
      BILLING_ROUTES.PATIENT_ACCOUNTS,
      BILLING_ROUTES.CHARGE_SHEETS,
      BILLING_ROUTES.SERVICES,
      BILLING_ROUTES.SERVICES_RADIOLOGY,
      BILLING_ROUTES.SERVICES_LABORATORY,
      BILLING_ROUTES.INVOICES,
      BILLING_ROUTES.PAYMENTS,
      BILLING_ROUTES.ALLOCATIONS,
      BILLING_ROUTES.RECEIPTS,
      BILLING_ROUTES.REFUNDS,
      BILLING_ROUTES.LEDGER,
    ]);
    const deferredWorkflowItems = billingNavigationItems.filter(
      (item) => !activePhasePaths.has(item.path)
    );

    expect(deferredWorkflowItems).toHaveLength(1);
    expect(deferredWorkflowItems.every((item) => item.enabled === false)).toBe(true);
  });
});
