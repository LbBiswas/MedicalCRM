import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import DoctorAppointmentsPage from '../pages/DoctorAppointmentsPage';
import DoctorAppointmentDetailPage from '../pages/DoctorAppointmentDetailPage';
import DoctorPatientDetailPage from '../pages/DoctorPatientDetailPage';

const appointmentFixture = {
  id: 'internal-id',
  hospitalId: 'hospital-id',
  appointmentNumber: 'APT20260001',
  appointmentDate: '2026-08-20',
  appointmentTime: '09:30:00',
  status: 'checked_in',
  reason: 'Fever',
  patientDTO: {
    patientId: 'PAT20260001',
    fullName: 'Raj K',
  },
  departmentDTO: {
    name: 'General Medicine',
  },
  specializationDTO: {
    speciality: 'Medicine',
  },
};

vi.mock('../hooks/useDoctorAppointments', () => ({
  DEFAULT_DOCTOR_APPOINTMENT_FILTERS: {
    page: 0,
    size: 20,
    sort: ['appointmentDate,asc', 'appointmentTime,asc'],
  },
  useDoctorAppointments: () => ({
    data: {
      content: [appointmentFixture],
      page: 0,
      totalPages: 1,
    },
    isError: false,
    isFetching: false,
    isLoading: false,
    refetch: vi.fn(),
  }),
  useDoctorAppointment: () => ({
    data: appointmentFixture,
    isError: false,
    isLoading: false,
    refetch: vi.fn(),
  }),
  useStartDoctorConsultation: () => ({
    mutate: vi.fn(),
    isPending: false,
    isSuccess: false,
    isError: false,
    data: null,
  }),
}));

vi.mock('../hooks/useDoctorPatients', () => ({
  useDoctorPatient: () => ({
    data: {
      id: 'patient-internal-id',
      hospitalId: 'hospital-id',
      patientId: 'PAT20260001',
      patientNumber: 'PAT20260001',
      firstName: 'Raj',
      lastName: 'K',
      fullName: 'Raj K',
      phone: '9999999999',
      email: null,
      dateOfBirth: '1990-01-01',
      gender: 'male',
      status: 'active',
    },
    isError: false,
    isLoading: false,
    refetch: vi.fn(),
  }),
  useDoctorClinicalHistory: () => ({
    data: {
      medicalRecords: {
        content: [
          {
            id: 'medical-record-id',
            recordType: 'opd',
            diagnosis: 'Fever',
            status: 'completed',
            recordDate: '2026-08-20',
          },
        ],
        page: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
      },
      prescriptions: {
        content: [
          {
            id: 'prescription-id',
            prescriptionNumber: 'RX2026000001',
            status: 'ACTIVE',
            prescribedAt: '2026-08-20T09:30:00.000Z',
            notes: 'After meals',
            items: [
              {
                lineNumber: 1,
                medicineName: 'Paracetamol',
                dosage: '500mg',
                frequency: 'Twice daily',
                duration: '3 days',
                quantity: 6,
              },
            ],
          },
        ],
        page: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
      },
      laboratory: {
        content: [
          {
            orderNumber: 'LAB2026000017',
            orderStatus: 'ORDERED',
            lineNumber: 1,
            itemStatus: 'SAMPLE_RECEIVED',
            orderDate: '2026-08-20T09:30:00.000Z',
            testName: 'LabTest4',
            testCode: 'LBT4',
            category: 'BLOOD',
            resultStatus: 'NOT_ENTERED',
            verifiedAt: '2026-08-20T10:00:00.000Z',
            publishedAt: '2026-08-20T10:05:00.000Z',
            resultText: null,
            resultJson: null,
            unit: 'mg/dL',
            referenceRange: '10-20',
            interpretation: 'Normal',
            abnormalFlag: false,
          },
        ],
        page: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
      },
      radiology: {
        content: [
          {
            orderNumber: 'RAD2026000004',
            orderStatus: 'RESULT_APPROVED',
            lineNumber: 1,
            itemStatus: 'RESULT_APPROVED',
            orderDate: '2026-08-20T11:30:00.000Z',
            testName: 'X-ray',
            testCode: 'XRAY',
            serviceNumber: 'RSV2026000005',
            serviceName: 'x-ray - Rediology',
            serviceCategory: 'X-Ray',
            category: 'XRAY',
            resultStatus: 'PUBLISHED',
            approvedAt: '2026-08-20T12:00:00.000Z',
            publishedAt: '2026-08-20T12:05:00.000Z',
            resultText: null,
            findings: 'No acute abnormality',
            impression: 'Clear chest',
            recommendation: 'Follow clinically',
          },
        ],
        page: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
      },
    },
    isError: false,
    isLoading: false,
  }),
}));

function renderWithProviders(route: string, element: ReactElement, path = route) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path={path} element={element} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Doctor Workspace pages', () => {
  it('renders doctor-scoped appointment rows and consultation eligibility', () => {
    renderWithProviders('/doctor/appointments', <DoctorAppointmentsPage />);

    expect(screen.getByRole('heading', { name: 'My Appointments' })).toBeInTheDocument();
    expect(screen.getByText('APT20260001')).toBeInTheDocument();
    expect(screen.getByText('Raj K')).toBeInTheDocument();
    expect(screen.getByText('Ready to start')).toBeInTheDocument();
  });

  it('renders appointment detail with appointment-number consultation entry route', () => {
    renderWithProviders(
      '/doctor/appointments/APT20260001',
      <DoctorAppointmentDetailPage />,
      '/doctor/appointments/:appointmentNumber'
    );

    expect(screen.getByRole('heading', { name: 'APT20260001' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Start or Resume Consultation' })).toHaveAttribute(
      'href',
      '/doctor/appointments/APT20260001/consultation'
    );
  });

  it('renders Doctor-scoped patient clinical history without exposing internal IDs', () => {
    renderWithProviders(
      '/doctor/patients/PAT20260001',
      <DoctorPatientDetailPage />,
      '/doctor/patients/:patientNumber'
    );

    expect(screen.getByRole('heading', { name: 'Raj K' })).toBeInTheDocument();
    expect(screen.getByText('RX2026000001')).toBeInTheDocument();
    expect(screen.getByText('Paracetamol')).toBeInTheDocument();
    expect(screen.getByText(/500mg/)).toBeInTheDocument();
    expect(screen.getByText('LabTest4')).toBeInTheDocument();
    expect(screen.getByText(/LAB2026000017/)).toBeInTheDocument();
    expect(screen.getByText('x-ray - Rediology')).toBeInTheDocument();
    expect(screen.getByText(/RAD2026000004/)).toBeInTheDocument();
    expect(screen.queryByText(/deferred/i)).not.toBeInTheDocument();
    expect(screen.queryByText('prescription-id')).not.toBeInTheDocument();
    expect(screen.queryByText('medical-record-id')).not.toBeInTheDocument();
    expect(screen.queryByText('lab-order-id')).not.toBeInTheDocument();
    expect(screen.queryByText('radiology-order-id')).not.toBeInTheDocument();
  });
});
