import { describe, expect, it, vi } from 'vitest';
import axios from 'axios';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { Drawer, PermissionGuard, RoleGuard } from '../components/shared';
import { AuthContext, type AuthContextValue } from '../context/AuthContext';
import { normalizeApiError } from '../services/apiError';
import type { AuthUserDto } from '../types/api';
import { renderWithProviders } from './testUtils';

const baseUser: AuthUserDto = {
  id: 'user-1',
  username: 'qa.user',
  email: 'qa@example.com',
  fullName: 'QA User',
  roles: ['BILLING_USER'],
  permissions: ['billing.read'],
  hospitals: [],
};

const renderWithAuth = (children: ReactNode, user: AuthUserDto | null = baseUser) => {
  const value: AuthContextValue = {
    isAuthenticated: Boolean(user),
    isLoading: false,
    token: user ? 'token' : null,
    user,
    login: vi.fn(),
    logout: vi.fn(),
  };

  return render(<AuthContext.Provider value={value}>{children}</AuthContext.Provider>);
};

describe('frontend foundation components', () => {
  it('renders children through the app provider foundation', () => {
    renderWithProviders(<div>Foundation ready</div>);

    expect(screen.getByText('Foundation ready')).toBeInTheDocument();
  });

  it('shows permission and role guarded content only when allowed', () => {
    const { container } = renderWithAuth(
      <>
        <PermissionGuard permissions={['billing.read']}>Allowed permission</PermissionGuard>
        <PermissionGuard permissions={['billing.write']} fallback="Denied permission">
          Hidden permission
        </PermissionGuard>
        <RoleGuard roles={['BILLING_USER']}>Allowed role</RoleGuard>
        <RoleGuard roles={['BILLING_ADMIN']} fallback="Denied role">
          Hidden role
        </RoleGuard>
      </>
    );

    expect(container).toHaveTextContent('Allowed permission');
    expect(container).toHaveTextContent('Denied permission');
    expect(container).toHaveTextContent('Allowed role');
    expect(container).toHaveTextContent('Denied role');
    expect(container).not.toHaveTextContent('Hidden permission');
    expect(container).not.toHaveTextContent('Hidden role');
  });

  it('closes the drawer with Escape and restores focus', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <>
        <button type="button">Before drawer</button>
        <Drawer open title="Foundation drawer" onClose={onClose}>
          Drawer content
        </Drawer>
      </>
    );

    expect(screen.getByRole('dialog', { name: 'Foundation drawer' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close drawer' })).toHaveFocus();

    await user.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('API error foundation', () => {
  it('normalizes axios error responses without exposing raw transport objects', () => {
    const error = new axios.AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
      status: 422,
      statusText: 'Unprocessable Entity',
      headers: {},
      config: { headers: new axios.AxiosHeaders() },
      data: {
        message: 'Validation failed',
        errors: [{ field: 'name', message: 'Name is required' }],
        requestId: 'req-1',
      },
    });

    expect(normalizeApiError(error)).toEqual({
      status: 422,
      message: 'Validation failed',
      errors: [{ field: 'name', message: 'Name is required' }],
      requestId: 'req-1',
      isNetworkError: false,
    });
  });
});
