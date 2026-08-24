import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axiosInstance } from '../axiosInstance';
import { createDoctorWithAccount } from '../api';

vi.mock('../axiosInstance', () => ({
  axiosInstance: {
    post: vi.fn(),
  },
}));

const mockedPost = vi.mocked(axiosInstance.post);

describe('doctor account provisioning API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedPost.mockResolvedValue({
      data: {
        success: true,
        message: 'Doctor account provisioned',
        data: { id: 'doctor-1', userId: 'user-1' },
      },
    });
  });

  it('uses the governed doctor register-with-account endpoint', async () => {
    const payload = {
      doctor: {
        hospitalId: 'hospital-1',
        departmentId: 'department-1',
        firstName: 'Raj',
        lastName: 'Kumar',
        email: 'raj.kumar@example.com',
        phone: '9999999999',
        experienceYears: 8,
        consultationCharge: 500,
        specializationIds: ['specialization-1'],
        active: true,
        degrees: [
          {
            degreeName: 'MBBS',
            institute: 'Medical College',
            yearOfPassing: 2018,
            licenseCode: 'LIC-RAJ-1',
          },
        ],
      },
      account: {
        mode: 'create' as const,
        username: 'dr.raj.kumar',
        email: 'raj.kumar@example.com',
        phone: '9999999999',
        fullName: 'Raj Kumar',
        password: 'DoctorPass1',
      },
    };

    await createDoctorWithAccount(payload);

    expect(mockedPost).toHaveBeenCalledWith('/doctor/register-with-account', payload);
    expect(mockedPost).not.toHaveBeenCalledWith('/doctor/register', expect.anything());
  });
});
