import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ConsultationEntryPage from '../pages/ConsultationEntryPage';

const mutateStart = vi.fn();
const mutateSave = vi.fn();
const mutateFinalize = vi.fn();
const mutateCreatePrescription = vi.fn();
const refetchConsultation = vi.fn();

const appointmentFixture = {
  id: 'appointment-internal-id',
  hospitalId: 'hospital-id',
  appointmentNumber: 'APT20260001',
  appointmentDate: '2026-08-20',
  appointmentTime: '09:30:00',
  status: 'checked_in',
  patientDTO: {
    patientId: 'PAT20260001',
    fullName: 'Raj K',
  },
};

const draftRecord = {
  id: '8d08d958-fd87-471b-a2d7-9dd7363ce927',
  diagnosis: 'Initial diagnosis',
  treatment: 'Initial treatment',
  notes: 'Initial notes',
  status: 'draft',
  version: 2,
  recordDate: '2026-08-20',
  recordType: 'opd',
};

let appointmentStatus = 'checked_in';
let consultationRecord = draftRecord;
let saveError: unknown = null;
let finalized = false;

vi.mock('../hooks/useDoctorAppointments', () => ({
  useDoctorAppointment: () => ({
    data: { ...appointmentFixture, status: appointmentStatus },
    isError: false,
    isLoading: false,
  }),
  useStartDoctorConsultation: () => ({
    data: { medicalRecord: draftRecord, created: false, encounter: {} },
    error: null,
    isError: false,
    isPending: false,
    isSuccess: true,
    mutate: mutateStart,
  }),
}));

vi.mock('../hooks/useDoctorConsultation', () => ({
  useDoctorConsultation: () => ({
    data: consultationRecord,
    error: null,
    isError: false,
    isLoading: false,
    refetch: refetchConsultation,
  }),
  useSaveDoctorConsultation: () => ({
    error: saveError,
    isPending: false,
    mutate: mutateSave,
  }),
  useFinalizeDoctorConsultation: () => ({
    error: null,
    isPending: false,
    mutate: mutateFinalize,
  }),
  useCreateConsultationPrescription: () => ({
    error: null,
    isPending: false,
    mutate: mutateCreatePrescription,
  }),
}));

function renderEditor() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/doctor/appointments/APT20260001/consultation']}>
        <Routes>
          <Route
            path="/doctor/appointments/:appointmentNumber/consultation"
            element={<ConsultationEntryPage />}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('ConsultationEntryPage editor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    appointmentStatus = 'checked_in';
    consultationRecord = draftRecord;
    saveError = null;
    finalized = false;
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    refetchConsultation.mockResolvedValue({ data: draftRecord });
    mutateSave.mockImplementation((_payload, options) => {
      options?.onSuccess?.({ ...draftRecord, diagnosis: 'Updated diagnosis', version: 3 });
    });
    mutateFinalize.mockImplementation((_payload, options) => {
      finalized = true;
      options?.onSuccess?.({ ...draftRecord, status: 'completed', version: 3 });
    });
    mutateCreatePrescription.mockImplementation((_payload, options) => {
      options?.onSuccess?.({
        prescriptionNumber: 'RX2026000001',
        medicalRecordId: draftRecord.id,
        items: [],
      });
    });
  });

  it('populates backend-supported fields and saves with expectedVersion', async () => {
    renderEditor();

    const diagnosis = screen.getByLabelText('Diagnosis');
    fireEvent.change(diagnosis, { target: { value: 'Updated diagnosis' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Draft' }));

    await waitFor(() => {
      expect(mutateSave).toHaveBeenCalledWith(
        {
          diagnosis: 'Updated diagnosis',
          treatment: 'Initial treatment',
          notes: 'Initial notes',
          expectedVersion: 2,
        },
        expect.any(Object)
      );
    });
  });

  it('shows conflict recovery and does not treat stale save as success', async () => {
    saveError = { status: 409, message: 'Consultation version conflict' };
    mutateSave.mockImplementation((_payload, options) => {
      options?.onError?.(saveError);
    });

    renderEditor();
    fireEvent.change(screen.getByLabelText('Diagnosis'), { target: { value: 'Stale diagnosis' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Draft' }));

    expect(await screen.findByText(/changed elsewhere/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reload Latest' }));

    await waitFor(() => expect(refetchConsultation).toHaveBeenCalled());
  });

  it('finalizes through backend operation and relies on authoritative response', async () => {
    renderEditor();
    fireEvent.click(screen.getByRole('button', { name: 'Finalize Consultation' }));

    await waitFor(() => {
      expect(mutateFinalize).toHaveBeenCalledWith(
        {
          diagnosis: 'Initial diagnosis',
          treatment: 'Initial treatment',
          notes: 'Initial notes',
          expectedVersion: 2,
        },
        expect.any(Object)
      );
    });
    expect(finalized).toBe(true);
  });

  it('renders finalized consultations as read-only', () => {
    consultationRecord = { ...draftRecord, status: 'completed' };

    renderEditor();

    expect(screen.getByText('Read-only finalized consultation')).toBeInTheDocument();
    expect(screen.getByLabelText('Diagnosis')).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Save Draft' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Finalize Consultation' })).not.toBeInTheDocument();
  });

  it('does not render the editor for non checked-in appointments', () => {
    appointmentStatus = 'scheduled';

    renderEditor();

    expect(screen.getByText('Appointment not checked in')).toBeInTheDocument();
    expect(screen.queryByText('Clinical Notes')).not.toBeInTheDocument();
  });

  it('creates a consultation prescription with backend-supported item fields', async () => {
    renderEditor();

    fireEvent.change(screen.getByLabelText('Medicine Name'), {
      target: { value: 'Paracetamol' },
    });
    fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: '6' } });
    fireEvent.change(screen.getByLabelText('Dosage'), { target: { value: '500mg' } });
    fireEvent.change(screen.getByLabelText('Frequency'), { target: { value: 'Twice daily' } });
    fireEvent.change(screen.getByLabelText('Duration'), { target: { value: '3 days' } });
    fireEvent.change(screen.getByLabelText('Instructions'), {
      target: { value: 'Take after food' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create Prescription' }));

    await waitFor(() => {
      expect(mutateCreatePrescription).toHaveBeenCalledWith(
        {
          status: 'ACTIVE',
          prescribedAt: undefined,
          notes: undefined,
          items: [
            {
              lineNumber: 1,
              medicineName: 'Paracetamol',
              dosage: '500mg',
              frequency: 'Twice daily',
              duration: '3 days',
              quantity: 6,
              instructions: 'Take after food',
            },
          ],
        },
        expect.any(Object)
      );
    });
  });

  it('validates prescription medicine name before submission', () => {
    renderEditor();

    fireEvent.click(screen.getByRole('button', { name: 'Create Prescription' }));

    expect(screen.getByText('Medicine name is required for item 1.')).toBeInTheDocument();
    expect(mutateCreatePrescription).not.toHaveBeenCalled();
  });
});
