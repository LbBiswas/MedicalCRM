import { describe, expect, it, vi, beforeEach } from 'vitest';
import { doctorWorkspaceApi } from '../api/doctorWorkspaceApi';
import { apiClient } from '../../../services/apiClient';

vi.mock('../../../services/apiClient', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
  unwrapApiResponse: (response: { data: unknown }) => response.data,
}));

const mockedGet = vi.mocked(apiClient.get);
const mockedPost = vi.mocked(apiClient.post);
const mockedPatch = vi.mocked(apiClient.patch);

describe('doctorWorkspaceApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedGet.mockResolvedValue({ data: {} });
    mockedPost.mockResolvedValue({ data: {} });
    mockedPatch.mockResolvedValue({ data: {} });
  });

  it('resolves doctor identity with the dedicated Doctor Workspace endpoint', async () => {
    await doctorWorkspaceApi.getMe();

    expect(mockedGet).toHaveBeenCalledWith('/doctor-workspace/me');
  });

  it('searches appointments without using hospital-wide appointment APIs', async () => {
    await doctorWorkspaceApi.searchAppointments({
      page: 0,
      size: 20,
      sort: ['appointmentDate,asc'],
      status: 'checked_in',
    });

    expect(mockedPost).toHaveBeenCalledWith('/doctor-workspace/appointments/search', {
      page: 0,
      size: 20,
      sort: ['appointmentDate,asc'],
      status: 'checked_in',
    });
    expect(mockedPost).not.toHaveBeenCalledWith('/appointments/search', expect.anything());
  });

  it('searches patients without using hospital-wide patient APIs', async () => {
    await doctorWorkspaceApi.searchPatients({
      page: 0,
      size: 20,
      sort: ['lastName,asc'],
      search: 'PAT2026',
    });

    expect(mockedPost).toHaveBeenCalledWith('/doctor-workspace/patients/search', {
      page: 0,
      size: 20,
      sort: ['lastName,asc'],
      search: 'PAT2026',
    });
    expect(mockedPost).not.toHaveBeenCalledWith('/patients/search', expect.anything());
  });

  it('starts consultation through appointment-number entry without exposing a route UUID', async () => {
    await doctorWorkspaceApi.startConsultation('APT20260001', {});

    expect(mockedPost).toHaveBeenCalledWith(
      '/doctor-workspace/appointments/APT20260001/consultation/start',
      {}
    );
  });

  it('saves consultation draft with expected version', async () => {
    await doctorWorkspaceApi.saveConsultation('8d08d958-fd87-471b-a2d7-9dd7363ce927', {
      diagnosis: 'Diagnosis',
      treatment: 'Treatment',
      notes: 'Notes',
      expectedVersion: 3,
    });

    expect(mockedPatch).toHaveBeenCalledWith(
      '/doctor-workspace/consultations/8d08d958-fd87-471b-a2d7-9dd7363ce927',
      {
        diagnosis: 'Diagnosis',
        treatment: 'Treatment',
        notes: 'Notes',
        expectedVersion: 3,
      }
    );
  });

  it('finalizes consultation with the governed endpoint', async () => {
    await doctorWorkspaceApi.finalizeConsultation('8d08d958-fd87-471b-a2d7-9dd7363ce927', {
      diagnosis: 'Diagnosis',
      treatment: 'Treatment',
      notes: '',
      expectedVersion: 4,
    });

    expect(mockedPost).toHaveBeenCalledWith(
      '/doctor-workspace/consultations/8d08d958-fd87-471b-a2d7-9dd7363ce927/finalize',
      {
        diagnosis: 'Diagnosis',
        treatment: 'Treatment',
        notes: '',
        expectedVersion: 4,
      }
    );
  });

  it('creates consultation prescription through the Doctor Workspace endpoint only', async () => {
    await doctorWorkspaceApi.createConsultationPrescription('8d08d958-fd87-471b-a2d7-9dd7363ce927', {
      status: 'ACTIVE',
      notes: 'After meals',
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
    });

    expect(mockedPost).toHaveBeenCalledWith(
      '/doctor-workspace/consultations/8d08d958-fd87-471b-a2d7-9dd7363ce927/prescriptions',
      {
        status: 'ACTIVE',
        notes: 'After meals',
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
      }
    );
    expect(mockedPost).not.toHaveBeenCalledWith('/prescriptions', expect.anything());
  });

  it('loads Doctor-scoped clinical history without using generic prescription history', async () => {
    await doctorWorkspaceApi.getClinicalHistory('PAT20260001');

    expect(mockedGet).toHaveBeenCalledWith(
      '/doctor-workspace/patients/PAT20260001/clinical-history'
    );
    expect(mockedGet).not.toHaveBeenCalledWith('/patients/PAT20260001/prescriptions');
  });
});
