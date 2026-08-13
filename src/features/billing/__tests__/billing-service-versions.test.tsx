import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axiosInstance } from '../../../services/axiosInstance';
import {
  BILLING_SERVICE_VERSION_API_ENDPOINTS,
  BILLING_SERVICE_VERSION_DEFAULT_SEARCH,
} from '../constants';
import { searchBillingServiceVersions } from '../api';
import { normalizeBillingServiceVersionSearchParams, useBillingServiceVersions } from '../hooks';
import { ChargeSheetForm } from '../components';
import type { BillingServiceVersionLookupDto } from '../types';
import type { ChargeSheetFormState } from '../utils';

vi.mock('../../../services/axiosInstance', () => ({
  axiosInstance: {
    post: vi.fn(),
  },
}));

const serviceVersion: BillingServiceVersionLookupDto = {
  approvalStatus: 'APPROVED',
  category: 'LAB',
  effectiveFrom: '2026-07-01',
  effectiveTo: null,
  price: 250,
  serviceCode: 'LAB-CBC',
  serviceId: '66666666-6666-4666-8666-666666666666',
  serviceName: 'Complete Blood Count',
  serviceVersionId: '55555555-5555-4555-8555-555555555555',
  status: 'ACTIVE',
  unit: 'each',
  versionNumber: 1,
};

const userWithPermission = {
  email: 'admin@example.com',
  fullName: 'Admin',
  id: 'user-id',
  permissions: ['billing.service-version.search'],
  username: 'admin',
};

const emptyFormState: ChargeSheetFormState = {
  expectedVersion: '',
  items: [{ quantity: '1', selectedService: null, serviceVersionId: '', sourceReference: '' }],
  patientId: '11111111-1111-4111-8111-111111111111',
  sourceDepartmentId: '',
  sourceModule: 'MANUAL',
  sourceReference: '',
};

function renderWithQueryClient(ui: ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('billing service versions frontend contract', () => {
  it('posts only the frozen frontend request fields to the frozen endpoint', async () => {
    vi.mocked(axiosInstance.post).mockResolvedValueOnce({
      data: {
        data: { content: [], page: 0, size: 20, totalElements: 0, totalPages: 1 },
        message: 'Billing service versions loaded',
        success: true,
      },
    });

    await searchBillingServiceVersions({
      category: 'LAB',
      page: 0,
      search: 'cbc',
      serviceCode: 'LAB',
      serviceName: 'blood',
      size: 20,
      sortBy: 'serviceName',
      sortDirection: 'asc',
    });

    expect(axiosInstance.post).toHaveBeenCalledWith(BILLING_SERVICE_VERSION_API_ENDPOINTS.SEARCH, {
      category: 'LAB',
      page: 0,
      search: 'cbc',
      serviceCode: 'LAB',
      serviceName: 'blood',
      size: 20,
      sortBy: 'serviceName',
      sortDirection: 'asc',
    });
  });

  it('normalizes lookup search params with frozen defaults', () => {
    expect(normalizeBillingServiceVersionSearchParams({ search: '  cbc  ' })).toEqual({
      ...BILLING_SERVICE_VERSION_DEFAULT_SEARCH,
      search: 'cbc',
    });
  });

  it('loads service versions through React Query', async () => {
    vi.mocked(axiosInstance.post).mockResolvedValueOnce({
      data: {
        data: { content: [serviceVersion], page: 0, size: 20, totalElements: 1, totalPages: 1 },
        message: 'Billing service versions loaded',
        success: true,
      },
    });

    function Probe() {
      const query = useBillingServiceVersions({ search: 'cbc' });
      return <div>{query.data?.content[0]?.serviceName ?? 'loading'}</div>;
    }

    renderWithQueryClient(<Probe />);

    await waitFor(() => expect(screen.getByText('Complete Blood Count')).toBeInTheDocument());
  });

  it('disables service search when the user lacks the lookup permission', () => {
    render(
      <ChargeSheetForm
        errors={{}}
        mode="create"
        onCancel={vi.fn()}
        onChange={vi.fn()}
        onSubmit={vi.fn()}
        saving={false}
        state={emptyFormState}
        user={{ ...userWithPermission, permissions: [] }}
      />
    );

    expect(screen.getByRole('button', { name: /search billing service/i })).toBeDisabled();
    expect(
      screen.getByText('You do not have permission to search billing services.')
    ).toBeInTheDocument();
  });

  it('selects a service version without changing the charge sheet payload shape', async () => {
    vi.mocked(axiosInstance.post).mockResolvedValueOnce({
      data: {
        data: { content: [serviceVersion], page: 0, size: 20, totalElements: 1, totalPages: 1 },
        message: 'Billing service versions loaded',
        success: true,
      },
    });
    const onChange = vi.fn();

    renderWithQueryClient(
      <ChargeSheetForm
        errors={{}}
        mode="create"
        onCancel={vi.fn()}
        onChange={onChange}
        onSubmit={vi.fn()}
        saving={false}
        state={emptyFormState}
        user={userWithPermission}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /search billing service/i }));
    await waitFor(() => expect(screen.getByText('Complete Blood Count')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /select complete blood count/i }));

    expect(onChange).toHaveBeenCalledWith({
      ...emptyFormState,
      items: [
        {
          ...emptyFormState.items[0],
          selectedService: serviceVersion,
          serviceVersionId: serviceVersion.serviceVersionId,
        },
      ],
    });
  });
});
