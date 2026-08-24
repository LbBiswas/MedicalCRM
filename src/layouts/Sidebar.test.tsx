import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { BILLING_ROUTES } from '../features/billing/constants';
import { AuthContext, type AuthContextValue } from '../context/AuthContext';
import type { AuthUserDto } from '../types/api';
import { Sidebar } from './Sidebar';

const renderSidebar = (user: AuthUserDto) => {
  const authContext: AuthContextValue = {
    isAuthenticated: true,
    isLoading: false,
    token: 'test-token',
    user,
    login: vi.fn(),
    logout: vi.fn(),
  };

  return render(
    <AuthContext.Provider value={authContext}>
      <MemoryRouter initialEntries={[BILLING_ROUTES.ROOT]}>
        <Sidebar />
      </MemoryRouter>
    </AuthContext.Provider>
  );
};

const createUser = (overrides: Partial<AuthUserDto> = {}): AuthUserDto => ({
  id: 'user-1',
  username: 'qa.user',
  fullName: 'QA User',
  email: 'qa@example.com',
  roles: [],
  permissions: [],
  hospitals: [],
  ...overrides,
});

describe('Sidebar billing navigation', () => {
  it('shows Billing for SUPER_ADMIN users and links to the billing root route', () => {
    renderSidebar(createUser({ roles: ['SUPER_ADMIN'] }));

    const billingLink = screen.getByRole('link', { name: /billing/i });

    expect(billingLink).toBeInTheDocument();
    expect(billingLink).toHaveAttribute('href', BILLING_ROUTES.ROOT);
  });

  it('hides Billing when the user lacks billing access', () => {
    renderSidebar(createUser({ permissions: ['patients.read'] }));

    expect(screen.queryByRole('link', { name: /billing/i })).not.toBeInTheDocument();
  });
});

describe('Sidebar doctor workspace navigation', () => {
  it('shows Doctor Workspace for DOCTOR role users', () => {
    renderSidebar(createUser({ roles: ['DOCTOR'] }));

    const doctorWorkspaceLink = screen.getByRole('link', { name: /doctor workspace/i });

    expect(doctorWorkspaceLink).toBeInTheDocument();
    expect(doctorWorkspaceLink).toHaveAttribute('href', '/doctor');
  });

  it('hides Doctor Workspace for non-doctor users', () => {
    renderSidebar(createUser({ permissions: ['patients.read'] }));

    expect(screen.queryByRole('link', { name: /doctor workspace/i })).not.toBeInTheDocument();
  });
});
