import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import PatientFinancialWorkspacePage from '../pages/PatientFinancialWorkspacePage';

const hookState = vi.hoisted(() => ({
  authUser: {
    permissions: ['billing.pfa.read'],
    roles: [],
    hospitals: [],
  },
  uuid: '11111111-1111-4111-8111-111111111111',
  pfaQuery: {
    data: {
      content: [
        {
          id: '11111111-1111-4111-8111-111111111111',
          pfaNumber: 'PFA-000001',
          patientId: 'PAT-000001',
          status: 'ACTIVE',
          currentBalance: 1200,
          outstandingAmount: 900,
          advanceBalance: 300,
          openedAt: '2026-07-20T10:00:00.000Z',
          closedAt: null,
          createdAt: '2026-07-20T10:00:00.000Z',
          updatedAt: '2026-07-21T10:00:00.000Z',
          version: 1,
          patient: {
            id: '22222222-2222-4222-8222-222222222222',
            patientId: 'PAT-000001',
            firstName: 'Asha',
            lastName: 'Rao',
            phone: '9999999999',
          },
        },
      ],
    },
    isError: false,
    isLoading: false,
  },
  invoicesQuery: {
    data: {
      content: [
        {
          id: '33333333-3333-4333-8333-333333333333',
          invoiceNumber: 'INV2026000001',
          pfaId: '11111111-1111-4111-8111-111111111111',
          patientId: 'PAT-000001',
          status: 'PENDING',
          invoiceDate: '2026-07-21T11:00:00.000Z',
          grossAmount: 900,
          discountAmount: 0,
          taxAmount: 0,
          netPayableAmount: 900,
          paidAmount: 0,
          outstandingAmount: 900,
          finalizedBy: null,
          finalizedAt: null,
          cancellationReason: null,
          cancelledBy: null,
          cancelledAt: null,
          createdAt: '2026-07-21T11:00:00.000Z',
          updatedAt: '2026-07-21T11:00:00.000Z',
          version: 1,
          patient: null,
          lines: [],
        },
      ],
      totalElements: 1,
    },
    isError: false,
    isLoading: false,
  },
  paymentsQuery: {
    data: {
      content: [
        {
          id: '44444444-4444-4444-8444-444444444444',
          pfaId: '11111111-1111-4111-8111-111111111111',
          invoiceId: null,
          currencyId: null,
          currencyCode: 'INR',
          paymentNumber: 'PAY-2026-000001',
          status: 'COMPLETED',
          paymentMethod: 'CASH',
          amount: 300,
          availableAllocationAmount: 300,
          externalReference: null,
          paymentDate: '2026-07-22T12:00:00.000Z',
          settlementStatus: null,
          completedBy: null,
          completedAt: null,
          createdAt: '2026-07-22T12:00:00.000Z',
          updatedAt: '2026-07-22T12:00:00.000Z',
          version: 1,
          allocations: [],
        },
      ],
      totalElements: 1,
    },
    isError: false,
    isLoading: false,
  },
  receiptsQuery: {
    data: {
      content: [
        {
          id: '55555555-5555-4555-8555-555555555555',
          paymentId: '44444444-4444-4444-8444-444444444444',
          invoiceId: null,
          pfaId: '11111111-1111-4111-8111-111111111111',
          receiptNumber: 'RCT-2026-000001',
          status: 'ISSUED',
          receiptAmount: 300,
          issuedBy: 'system',
          issuedAt: '2026-07-22T12:10:00.000Z',
          isReissue: false,
          createdAt: '2026-07-22T12:10:00.000Z',
          payment: {
            id: '44444444-4444-4444-8444-444444444444',
            pfaId: '11111111-1111-4111-8111-111111111111',
            invoiceId: null,
            paymentNumber: 'PAY-2026-000001',
            status: 'COMPLETED',
            paymentMethod: 'CASH',
            amount: 300,
            paymentDate: '2026-07-22T12:00:00.000Z',
          },
        },
      ],
      totalElements: 1,
    },
    isError: false,
    isLoading: false,
  },
  refundsQuery: {
    data: {
      content: [],
      totalElements: 0,
    },
    isError: false,
    isLoading: false,
  },
  ledgersQuery: {
    data: {
      content: [
        {
          id: '66666666-6666-4666-8666-666666666666',
          hospitalId: 'hospital-1',
          pfaId: '11111111-1111-4111-8111-111111111111',
          paymentId: null,
          invoiceId: null,
          sourceAggregate: 'PAYMENT',
          sourceAggregateId: 'PAY-2026-000001',
          eventType: 'PAYMENT_CREATED',
          eventTimestamp: '2026-07-22T12:00:00.000Z',
          amount: 300,
          currencyCode: 'INR',
          actorId: null,
          correlationId: null,
          metadata: null,
          createdAt: '2026-07-22T12:00:00.000Z',
        },
      ],
      totalElements: 1,
    },
    isError: false,
    isLoading: false,
  },
  pendingChargesQuery: {
    data: {
      summary: {
        chargeCount: 4,
        departmentCount: 4,
        pendingAmount: 4700,
      },
      metadata: {
        generatedAt: '2026-07-22T12:20:00.000Z',
        aggregationVersion: 'EF3A.v1',
        pfaNumber: 'PFA-000001',
      },
      pagination: {
        page: 0,
        pageSize: 20,
        totalRecords: 2,
        totalPages: 1,
      },
      charges: [
        {
          businessIdentifier: 'CHG-2026-000001',
          chargeNumber: 'CHG-2026-000001',
          patient: {
            patientNumber: 'PAT-000001',
            displayName: 'Asha Rao',
            phone: '9999999999',
          },
          pfa: {
            pfaNumber: 'PFA-000001',
            status: 'ACTIVE',
          },
          department: 'Laboratory',
          sourceModule: 'LABORATORY',
          sourceReference: 'LAB2026000001:ITEM:1:LAB',
          sourceNavigation: {
            sourceModule: 'LABORATORY',
            sourceReference: 'LAB2026000001:ITEM:1:LAB',
            sourceBusinessIdentifier: 'LAB2026000001',
            sourceLineNumber: 1,
            sourceServiceIdentifier: 'CBC',
            sourceDisplayName: 'Complete Blood Count',
            targetRoute: '/laboratory/orders/LAB2026000001',
            requiredPermission: 'lab_orders.read',
          },
          chargeType: 'SERVICE',
          serviceName: 'Complete Blood Count',
          serviceVersion: 1,
          pricingPolicyVersion: 1,
          quantity: 1,
          unitPriceSnapshot: 500,
          discountSnapshot: 0,
          taxSnapshot: 0,
          netAmount: 500,
          financialStatus: 'PENDING_REVIEW',
          createdDate: '2026-07-21T10:00:00.000Z',
          snapshot: {
            serviceCode: 'LAB-CBC',
            serviceName: 'Complete Blood Count',
            category: 'Lab',
            serviceVersion: 1,
            pricingPolicyVersion: 1,
            unitPrice: 500,
            discount: 0,
            tax: 0,
          },
        },
        {
          businessIdentifier: 'CHG-2026-000002',
          chargeNumber: 'CHG-2026-000002',
          patient: {
            patientNumber: 'PAT-000001',
            displayName: 'Asha Rao',
            phone: '9999999999',
          },
          pfa: {
            pfaNumber: 'PFA-000001',
            status: 'ACTIVE',
          },
          department: 'Pharmacy',
          sourceModule: 'PHARMACY',
          chargeType: 'ITEM',
          serviceName: 'Paracetamol',
          serviceVersion: 1,
          pricingPolicyVersion: 1,
          quantity: 2,
          unitPriceSnapshot: 100,
          discountSnapshot: null,
          taxSnapshot: null,
          netAmount: 200,
          financialStatus: 'VERIFIED',
          createdDate: '2026-07-20T10:00:00.000Z',
          snapshot: {
            serviceCode: 'PHARM-PARA',
            serviceName: 'Paracetamol',
            category: 'Medication',
            serviceVersion: 1,
            pricingPolicyVersion: 1,
            unitPrice: 100,
            discount: null,
            tax: null,
          },
        },
        {
          businessIdentifier: 'CHG2026000014',
          chargeNumber: 'CHG2026000014',
          chargeSheetNumber: 'CS2026000012',
          patient: {
            patientNumber: 'PAT-000001',
            displayName: 'Asha Rao',
            phone: '9999999999',
          },
          pfa: {
            pfaNumber: 'PFA-000001',
            status: 'ACTIVE',
          },
          department: 'Radiology',
          sourceModule: 'RADIOLOGY',
          sourceReference: 'RAD2026000023:ITEM:1:RADIOLOGY',
          sourceNavigation: {
            sourceModule: 'RADIOLOGY',
            sourceReference: 'RAD2026000023:ITEM:1:RADIOLOGY',
            sourceBusinessIdentifier: 'RAD2026000023',
            sourceLineNumber: 1,
            sourceServiceIdentifier: 'RSV2026000005',
            sourceDisplayName: 'MRI Brain',
            targetRoute: '/radiology/orders/RAD2026000023',
            requiredPermission: 'radiology.orders.read',
          },
          chargeType: 'RADIOLOGY',
          serviceName: 'MRI Brain',
          serviceVersion: 1,
          pricingPolicyVersion: null,
          quantity: 1,
          unitPriceSnapshot: 3500,
          discountSnapshot: null,
          taxSnapshot: null,
          netAmount: 3500,
          financialStatus: 'NOT_INVOICED',
          createdDate: '2026-08-10T20:52:53.366Z',
          snapshot: {
            serviceCode: 'BILL-RAD-CERT-2026-02',
            serviceName: 'MRI Brain',
            category: 'RADIOLOGY',
            serviceVersion: 1,
            pricingPolicyVersion: null,
            unitPrice: 3500,
            discount: null,
            tax: null,
          },
        },
        {
          businessIdentifier: 'CHG2026000015',
          chargeNumber: 'CHG2026000015',
          chargeSheetNumber: 'CS2026000013',
          patient: {
            patientNumber: 'PAT-000001',
            displayName: 'Asha Rao',
            phone: '9999999999',
          },
          pfa: {
            pfaNumber: 'PFA-000001',
            status: 'ACTIVE',
          },
          department: 'Appointments',
          sourceModule: 'APPOINTMENT',
          sourceReference: 'APT2026000001:CONSULTATION',
          sourceNavigation: {
            sourceModule: 'APPOINTMENT',
            sourceReference: 'APT2026000001:CONSULTATION',
            sourceBusinessIdentifier: 'APT2026000001',
            sourceLineNumber: null,
            sourceServiceIdentifier: null,
            sourceDisplayName: 'Consultation',
            targetRoute: '/appointments/APT2026000001',
            requiredPermission: 'appointments.read',
          },
          chargeType: 'CONSULTATION',
          serviceName: 'Consultation',
          serviceVersion: 1,
          pricingPolicyVersion: null,
          quantity: 1,
          unitPriceSnapshot: 500,
          discountSnapshot: null,
          taxSnapshot: null,
          netAmount: 500,
          financialStatus: 'NOT_INVOICED',
          createdDate: '2026-08-10T21:52:53.366Z',
          snapshot: {
            serviceCode: 'BILL-CONSULT-2026-01',
            serviceName: 'Consultation',
            category: 'APPOINTMENT',
            serviceVersion: 1,
            pricingPolicyVersion: null,
            unitPrice: 500,
            discount: null,
            tax: null,
          },
        },
      ],
      departmentGroups: [
        {
          key: 'LABORATORY',
          label: 'Laboratory',
          chargeCount: 1,
          pendingAmount: 500,
          charges: [] as unknown[],
        },
        {
          key: 'PHARMACY',
          label: 'Pharmacy',
          chargeCount: 1,
          pendingAmount: 200,
          charges: [] as unknown[],
        },
      ],
    },
    isError: false,
    isLoading: false,
    isFetching: false,
  },
  patientSearchQuery: {
    data: {
      content: [
        {
          id: '22222222-2222-4222-8222-222222222222',
          patientId: 'PAT-000001',
          firstName: 'Asha',
          lastName: 'Rao',
          phone: '9999999999',
          status: 'ACTIVE',
          dateOfBirth: '1990-01-01',
          gender: 'Female',
          genderCode: 'F',
          address: '',
          emergencyContact: '',
          emergencyPhone: '',
          bloodType: '',
          bloodTypeCode: null,
          allergies: '',
          medicalHistory: '',
          createdAt: '2026-07-20T10:00:00.000Z',
          updatedAt: '2026-07-21T10:00:00.000Z',
        },
      ],
    },
    isError: false,
    isFetching: false,
  },
}));

hookState.pendingChargesQuery.data.departmentGroups = [
  {
    key: 'LABORATORY',
    label: 'Laboratory',
    chargeCount: 1,
    pendingAmount: 500,
    charges: [hookState.pendingChargesQuery.data.charges[0]],
  },
  {
    key: 'PHARMACY',
    label: 'Pharmacy',
    chargeCount: 1,
    pendingAmount: 200,
    charges: [hookState.pendingChargesQuery.data.charges[1]],
  },
  {
    key: 'RADIOLOGY',
    label: 'Radiology',
    chargeCount: 1,
    pendingAmount: 3500,
    charges: [hookState.pendingChargesQuery.data.charges[2]],
  },
  {
    key: 'APPOINTMENT',
    label: 'Appointments',
    chargeCount: 1,
    pendingAmount: 500,
    charges: [hookState.pendingChargesQuery.data.charges[3]],
  },
];

vi.mock('../../../context/useAuth', () => ({
  useAuth: () => ({ user: hookState.authUser }),
}));

vi.mock('../hooks', () => ({
  usePatientFinancialAccounts: () => hookState.pfaQuery,
  useBillingPatientSearch: () => hookState.patientSearchQuery,
  useInvoices: () => hookState.invoicesQuery,
  usePayments: () => hookState.paymentsQuery,
  useReceipts: () => hookState.receiptsQuery,
  useRefunds: () => hookState.refundsQuery,
  useLedgers: () => hookState.ledgersQuery,
  usePendingCharges: () => hookState.pendingChargesQuery,
}));

function renderWorkspace() {
  return render(
    <MemoryRouter>
      <PatientFinancialWorkspacePage />
    </MemoryRouter>
  );
}

describe('PatientFinancialWorkspacePage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    hookState.authUser.permissions = ['billing.pfa.read'];
    hookState.pfaQuery.isError = false;
    hookState.pfaQuery.isLoading = false;
    hookState.pfaQuery.data.content = [hookState.pfaQuery.data.content[0]];
    hookState.pendingChargesQuery.isError = false;
    hookState.pendingChargesQuery.isLoading = false;
    hookState.pendingChargesQuery.isFetching = false;
  });

  it('renders patient context and financial summary from existing read-only data', () => {
    renderWorkspace();

    expect(
      screen.getByRole('heading', { name: 'Patient Financial Workspace', level: 2 })
    ).toBeInTheDocument();
    expect(screen.getByText('Primary Workspace')).toBeInTheDocument();
    expect(screen.getAllByText('Asha Rao').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/PAT-000001/).length).toBeGreaterThan(0);
    expect(screen.getByText('PFA-000001')).toBeInTheDocument();
    expect(screen.getByText('Outstanding')).toBeInTheDocument();
    expect(screen.getAllByText('Pending Charges').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Paid').length).toBeGreaterThan(0);
    expect(screen.getByText('Last Payment')).toBeInTheDocument();
    expect(screen.getByText('Attention Needed')).toBeInTheDocument();
    expect(screen.getAllByText('Review Pending Charges').length).toBeGreaterThan(0);
    expect(
      screen.getByText((_, element) => element?.textContent === 'Lab(Available)')
    ).toBeInTheDocument();
    expect(
      screen.getByText((_, element) => element?.textContent === 'Radiology(Available)')
    ).toBeInTheDocument();
    expect(
      screen.getByText((_, element) => element?.textContent === 'Pharmacy(Available)')
    ).toBeInTheDocument();
  });

  it('renders documents, history, and timeline using business identifiers', async () => {
    const user = userEvent.setup();

    renderWorkspace();

    await user.click(screen.getByRole('tab', { name: 'Documents' }));

    expect(screen.getAllByText('INV2026000001').length).toBeGreaterThan(0);
    expect(screen.getByText('Payment Receipt')).toBeInTheDocument();
    expect(screen.getAllByText('RCT-2026-000001').length).toBeGreaterThan(0);
    expect(screen.getByLabelText('INV2026000001 document actions')).toHaveTextContent('Preview');
    expect(
      screen
        .getAllByRole('button', { name: 'Download' })
        .every((button) => button.hasAttribute('disabled'))
    ).toBe(true);

    await user.click(screen.getByRole('tab', { name: 'History' }));

    expect(screen.getByText('Invoice INV2026000001')).toBeInTheDocument();
    expect(screen.getByText('Payment PAY-2026-000001')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Timeline' }));

    expect(screen.getByText('Payment Received: PAY-2026-000001')).toBeInTheDocument();
    expect(screen.getByText('Document Generated: RCT-2026-000001')).toBeInTheDocument();

    await user.click(
      within(screen.getByLabelText('Timeline filters')).getByRole('button', { name: 'Documents' })
    );

    expect(screen.queryByText('Payment Received: PAY-2026-000001')).not.toBeInTheDocument();
    expect(screen.getByText('Document Generated: RCT-2026-000001')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Audit' }));

    expect(screen.getByText('Invoice record updated')).toBeInTheDocument();
    expect(screen.getByText('Receipt issued')).toBeInTheDocument();
  });

  it('keeps smart actions disabled and hides technical UUIDs', () => {
    const { container } = renderWorkspace();

    expect(screen.getByRole('button', { name: 'Generate Invoice' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Receive Payment' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Print Receipt' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'More' })).toBeDisabled();
    expect(container).not.toHaveTextContent(
      /[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i
    );
  });

  it('renders the Phase 2A enterprise shell, visual search, visit selector, ribbon, and right rail', async () => {
    const user = userEvent.setup();

    renderWorkspace();

    expect(screen.getByRole('link', { name: 'Skip to workspace content' })).toHaveAttribute(
      'href',
      '#enterprise-workspace-main'
    );
    expect(
      screen.getByRole('button', { name: /search patient, uhid, pfa, invoice/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Select patient visit')).toBeDisabled();
    expect(screen.getByLabelText('Financial status ribbon')).toHaveTextContent('Partially Paid');
    expect(screen.getByLabelText('Smart action bar')).toHaveTextContent('Generate Invoice');
    expect(screen.getByLabelText('Workspace right rail')).toHaveTextContent('Next Best Action');
    expect(screen.getByLabelText('Workspace layout configuration')).toHaveTextContent(
      'Patient Context'
    );

    await user.click(screen.getByRole('button', { name: /search patient, uhid, pfa, invoice/i }));

    const searchDialog = screen.getByRole('dialog', { name: 'Enterprise Billing Search' });
    expect(searchDialog).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(
        'Patient name, UHID, patient number, PFA, invoice, receipt, visit number'
      )
    ).toBeInTheDocument();
    expect(within(searchDialog).getByRole('button', { name: 'All' })).toBeInTheDocument();
    expect(within(searchDialog).getByRole('button', { name: 'Patients' })).toBeInTheDocument();
  });

  it('renders charge review from pending charge groups with filters and disabled future actions', async () => {
    const user = userEvent.setup();
    const { container } = renderWorkspace();

    await user.click(screen.getByRole('tab', { name: 'Charges' }));

    expect(screen.getByRole('heading', { name: 'Charge Review' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /LABORATORY/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /PHARMACY/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /RADIOLOGY/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /APPOINTMENT/i })).toBeInTheDocument();
    expect(screen.getByText('CHG-2026-000001')).toBeInTheDocument();
    expect(screen.getAllByText('Complete Blood Count').length).toBeGreaterThan(0);
    expect(screen.getByText('LAB2026000001')).toBeInTheDocument();
    expect(screen.getByText('CBC')).toBeInTheDocument();
    expect(screen.getByText('CHG-2026-000002')).toBeInTheDocument();
    expect(screen.getByText('CHG2026000014')).toBeInTheDocument();
    expect(screen.getByText('CS2026000012')).toBeInTheDocument();
    expect(screen.getByText('RAD2026000023')).toBeInTheDocument();
    expect(screen.getByText('RSV2026000005')).toBeInTheDocument();
    expect(screen.getAllByText('MRI Brain').length).toBeGreaterThan(0);
    expect(screen.getByText('APT2026000001')).toBeInTheDocument();
    expect(screen.getByText('CS2026000013')).toBeInTheDocument();
    expect(screen.getAllByText('Consultation').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Permission required').length).toBeGreaterThanOrEqual(3);
    expect(screen.queryByRole('link', { name: 'RAD2026000023' })).not.toBeInTheDocument();
    expect(screen.getAllByText('PFA-000001').length).toBeGreaterThan(0);
    expect(screen.getByText('EF3A.v1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Future Invoice' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Future Payment' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Future Refund' })).toBeDisabled();

    await user.type(screen.getByLabelText('Search'), 'CHG-2026-000002');
    await user.selectOptions(screen.getByLabelText('Sort'), 'service');

    expect(screen.queryByText('Complete Blood Count')).not.toBeInTheDocument();
    expect(screen.getByText('Paracetamol')).toBeInTheDocument();
    expect(container).not.toHaveTextContent(
      /[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i
    );
  });

  it('enables source navigation only when the user has the required source module permissions', async () => {
    const user = userEvent.setup();
    hookState.authUser.permissions = [
      'billing.pfa.read',
      'radiology.orders.read',
      'lab_orders.read',
      'appointments.read',
    ];

    renderWorkspace();

    await user.click(screen.getByRole('tab', { name: 'Charges' }));

    expect(screen.getByRole('link', { name: 'RAD2026000023' })).toHaveAttribute(
      'href',
      '/radiology/orders/RAD2026000023'
    );
    expect(screen.getByRole('link', { name: 'LAB2026000001' })).toHaveAttribute(
      'href',
      '/laboratory/orders/LAB2026000001'
    );
    expect(screen.getByRole('link', { name: 'APT2026000001' })).toHaveAttribute(
      'href',
      '/appointments/APT2026000001'
    );
    expect(screen.queryByText('Permission required')).not.toBeInTheDocument();
  });

  it('renders governed placeholders when no PFA is available', () => {
    hookState.pfaQuery.data.content = [];

    renderWorkspace();

    expect(screen.getAllByText('Workspace data unavailable').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Not available').length).toBeGreaterThan(0);
  });
});
