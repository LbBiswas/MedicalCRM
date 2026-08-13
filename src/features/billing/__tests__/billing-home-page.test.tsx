import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import BillingHomePage from '../pages/BillingHomePage';
import { BILLING_ROUTES } from '../constants';

vi.mock('../../../hooks/usePermission', () => ({
  useAnyPermission: () => true,
  usePermission: () => true,
}));

describe('BillingHomePage', () => {
  it('shows a workflow-first billing workspace without dashboard-first KPI panels', () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <BillingHomePage />
        </MemoryRouter>
      </QueryClientProvider>
    );

    expect(screen.getByRole('heading', { name: 'Billing Workspace' })).toBeInTheDocument();
    expect(screen.getByText('Operator Workspace')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Find Patient or Billing Document' })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Quick Actions' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: "Today's Work" })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Recent Activity' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Reports / Analytics' })).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /Search Patients/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Search Invoices/i })).toHaveAttribute(
      'href',
      BILLING_ROUTES.INVOICES
    );
    expect(screen.getByRole('link', { name: /Search Payments/i })).toHaveAttribute(
      'href',
      BILLING_ROUTES.PAYMENTS
    );

    expect(screen.getByRole('heading', { name: 'New Invoice' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Receive Payment' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Issue Refund' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Generate Final Bill' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Print Last Document' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Download Last PDF' })).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Patient Financial Accounts' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Charge Sheets' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pending Invoices' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Financial Ledger' })).toBeInTheDocument();

    expect(screen.queryByRole('heading', { name: 'KPI Summary' })).not.toBeInTheDocument();
    expect(screen.queryByText('Backend Required')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Recent Ledger Events' })).not.toBeInTheDocument();
  });
});
