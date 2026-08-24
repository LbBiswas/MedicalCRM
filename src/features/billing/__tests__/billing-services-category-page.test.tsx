import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import BillingServicesPage from '../pages/BillingServicesPage';

vi.mock('../../../hooks/usePermission', () => ({
  usePermission: () => true,
}));

vi.mock('../hooks', async () => {
  const actual = await vi.importActual<typeof import('../hooks')>('../hooks');
  return {
    ...actual,
    useBillingServices: () => ({
      data: {
        content: [
          {
            serviceCode: 'RAD-001',
            serviceName: 'Radiology Service',
            category: 'RADIOLOGY',
            status: 'ACTIVE',
            latestVersion: {
              versionNumber: 1,
              price: 1500,
              effectiveFrom: '2026-08-13',
            },
          },
          {
            serviceCode: 'LAB-001',
            serviceName: 'Laboratory Service',
            category: 'LABORATORY',
            status: 'ACTIVE',
            latestVersion: {
              versionNumber: 1,
              price: 500,
              effectiveFrom: '2026-08-13',
            },
          },
        ],
        page: 0,
        totalPages: 1,
      },
      error: null,
      isError: false,
      isFetching: false,
      isLoading: false,
      refetch: vi.fn(),
    }),
  };
});

function renderPage(initialEntry: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/billing/services" element={<BillingServicesPage />} />
          <Route
            path="/billing/services/radiology"
            element={<BillingServicesPage categoryKey="radiology" />}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('BillingServicesPage category views', () => {
  it('locks query-string radiology views to radiology rows only', () => {
    renderPage('/billing/services?category=RADIOLOGY');

    expect(screen.getByRole('heading', { name: 'Radiology Billing Services' })).toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'Billing services' });
    expect(within(table).getByText('RAD-001')).toBeInTheDocument();
    expect(within(table).queryByText('LAB-001')).not.toBeInTheDocument();
  });

  it('locks clean radiology routes to radiology rows only', () => {
    renderPage('/billing/services/radiology');

    expect(screen.getByRole('heading', { name: 'Radiology Billing Services' })).toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'Billing services' });
    expect(within(table).getByText('RAD-001')).toBeInTheDocument();
    expect(within(table).queryByText('LAB-001')).not.toBeInTheDocument();
  });
});
