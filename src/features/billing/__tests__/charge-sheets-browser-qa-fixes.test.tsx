import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { normalizeApiError } from '../../../services/apiError';
import type { NormalizedApiError } from '../../../types/apiFoundation';
import { ChargeSheetForm } from '../components';
import ChargeSheetDetailPage from '../pages/ChargeSheetDetailPage';
import type { ChargeSheetFormState } from '../utils';

const hookMocks = vi.hoisted(() => ({
  useChargeSheet: vi.fn(),
  useBillingServiceVersions: vi.fn(),
  useCreateInvoiceFromChargeSheet: vi.fn(),
  useDeleteChargeSheet: vi.fn(),
  usePostChargeSheet: vi.fn(),
  useSubmitChargeSheet: vi.fn(),
  useVerifyChargeSheet: vi.fn(),
}));

vi.mock('../hooks', () => hookMocks);

vi.mock('../../../hooks/usePermission', () => ({
  usePermission: () => true,
}));

function createMutationMock() {
  return {
    error: null,
    isPending: false,
    mutate: vi.fn(),
  };
}

const emptyFormState: ChargeSheetFormState = {
  expectedVersion: '',
  items: [{ quantity: '1', serviceVersionId: '', sourceReference: '' }],
  patientId: '',
  sourceDepartmentId: '',
  sourceModule: 'MANUAL',
  sourceReference: '',
};

describe('charge sheet browser QA fixes', () => {
  it('renders patient required validation clearly without being masked by item validation', () => {
    render(
      <ChargeSheetForm
        errors={{
          items: 'Every item requires a selected billing service.',
          patientId: 'Patient selection is required.',
        }}
        mode="create"
        onCancel={vi.fn()}
        onChange={vi.fn()}
        onSubmit={vi.fn()}
        saving={false}
        state={emptyFormState}
      />
    );

    expect(screen.getAllByText('Patient selection is required.').length).toBeGreaterThan(1);
    expect(
      screen.getAllByText('Every item requires a selected billing service.').length
    ).toBeGreaterThan(1);
    expect(screen.getAllByRole('alert')[0]).toHaveTextContent(
      'Please correct the highlighted fields.'
    );
  });

  it('preserves backend business validation messages after axios interceptor normalization', () => {
    const normalizedError: NormalizedApiError = {
      errors: [],
      isNetworkError: false,
      message: 'Active patient financial account is required',
      status: 422,
    };

    expect(normalizeApiError(normalizedError).message).toBe(
      'Active patient financial account is required'
    );
  });

  it('renders a clear not-found state and list navigation for charge sheet detail 404 responses', () => {
    hookMocks.useChargeSheet.mockReturnValue({
      data: undefined,
      error: {
        errors: [],
        isNetworkError: false,
        message: 'Charge sheet not found',
        status: 404,
      },
      isError: true,
      isLoading: false,
      refetch: vi.fn(),
    });
    hookMocks.useSubmitChargeSheet.mockReturnValue(createMutationMock());
    hookMocks.useVerifyChargeSheet.mockReturnValue(createMutationMock());
    hookMocks.usePostChargeSheet.mockReturnValue(createMutationMock());
    hookMocks.useDeleteChargeSheet.mockReturnValue(createMutationMock());
    hookMocks.useCreateInvoiceFromChargeSheet.mockReturnValue(createMutationMock());

    render(
      <MemoryRouter
        initialEntries={['/billing/charge-sheets/11111111-1111-4111-8111-111111111111']}
      >
        <Routes>
          <Route path="/billing/charge-sheets/:id" element={<ChargeSheetDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Charge sheet not found');
    expect(screen.getByRole('link', { name: /back to charge sheet list/i })).toBeInTheDocument();
  });
});
