import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { X, Save, User, FileText } from 'lucide-react';
import { Patient } from '../../types';
import { generatePatientId } from '../../utils/taxCalculations';
import { createPatient, updatePatient, getMasters } from '../../services/api';
import { getCurrentHospitalId } from '../../utils/hospitalManager';
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface PatientFormProps {
  patient?: Patient;
  onSave: (patient: Partial<Patient>) => void;
  onCancel: () => void;
}

type MasterOption = {
  id: string;
  commonCode: string;
  commonDesc: string;
  commonSrlNo?: number;
  active?: boolean;
};

const normalizeMasterValue = (value: unknown): string =>
  String(value || '')
    .trim()
    .toLowerCase();

const findMasterOption = (options: MasterOption[], value: unknown): MasterOption | undefined => {
  const normalizedValue = normalizeMasterValue(value);
  return options.find(
    (option) =>
      normalizeMasterValue(option.commonCode) === normalizedValue ||
      normalizeMasterValue(option.commonDesc) === normalizedValue ||
      normalizeMasterValue(option.id) === normalizedValue
  );
};

export default function PatientForm({ patient, onSave, onCancel }: PatientFormProps) {
  const patientRecord = patient as any;

  const toDateInputValue = (value: unknown): string => {
    if (!value) return '';
    const text = String(value);
    return text.includes('T') ? text.slice(0, 10) : text;
  };

  const calculateAgeFromDateOfBirth = (value: unknown): string => {
    if (!value) return '';
    const birthDate = new Date(String(value));
    if (Number.isNaN(birthDate.getTime())) return '';

    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const hasBirthdayPassed =
      today.getMonth() > birthDate.getMonth() ||
      (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());

    if (!hasBirthdayPassed) {
      age -= 1;
    }

    return age >= 0 && age <= 130 ? String(age) : '';
  };

  const defaultValues = {
    patientId: patientRecord?.patientId || generatePatientId(),
    firstName: patientRecord?.firstName || '',
    lastName: patientRecord?.lastName || '',
    email: patientRecord?.email || '',
    phone: patientRecord?.phone || '',
    dateOfBirth: toDateInputValue(patientRecord?.dateOfBirth),
    age: calculateAgeFromDateOfBirth(patientRecord?.dateOfBirth),
    gender: patientRecord?.gender || 'male',
    genderCode: '',
    address: patientRecord?.address || '',
    emergencyContact: patientRecord?.emergencyContact || '',
    emergencyPhone: patientRecord?.emergencyPhone || '',
  };

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useForm({ defaultValues });
  const dateOfBirthValue = watch('dateOfBirth');

  useEffect(() => {
    setValue('age', calculateAgeFromDateOfBirth(dateOfBirthValue));
  }, [dateOfBirthValue, setValue]);

  useEffect(() => {
    if (patientRecord) {
      setValue('patientId', patientRecord.patientId || '');
      setValue('firstName', patientRecord.firstName || '');
      setValue('lastName', patientRecord.lastName || '');
      setValue('email', patientRecord.email || '');
      setValue('phone', patientRecord.phone || '');
      setValue('dateOfBirth', toDateInputValue(patientRecord.dateOfBirth));
      setValue('age', calculateAgeFromDateOfBirth(patientRecord.dateOfBirth));
      setValue('address', patientRecord.address || '');
      setValue('emergencyContact', patientRecord.emergencyContact || '');
      setValue('emergencyPhone', patientRecord.emergencyPhone || '');

      if (typeof patientRecord.genderCode === 'object' && patientRecord.genderCode.commonCode) {
        setValue('genderCode', patientRecord.genderCode.commonCode);
      } else if (typeof patientRecord.genderCode === 'string') {
        setValue('genderCode', patientRecord.genderCode);
      }
    }
  }, [patientRecord, setValue]);
  const [genderOptions, setGenderOptions] = useState<MasterOption[]>([]);

  useEffect(() => {
    const hospitalId = getCurrentHospitalId() || undefined;
    const masterParams = { hospitalId, active: true };

    getMasters('GENDER', masterParams)
      .then((res) => {
        const options = (res || []) as MasterOption[];
        setGenderOptions(options);
        const genderCode = getValues('genderCode');
        if (!genderCode && options.length > 0) {
          if (patientRecord?.gender) {
            const found = options.find(
              (g) =>
                g.commonDesc?.toLowerCase().trim() === patientRecord.gender.toLowerCase().trim()
            );
            setValue('genderCode', found ? found.commonCode : options[0].commonCode);
          } else {
            setValue('genderCode', options[0].commonCode);
          }
        }
      })
      .catch(() => {
        alert('Failed to fetch gender options. Check network and API.');
      });
  }, [getValues, patientRecord, setValue]);

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (payload: any) => {
      if (patient && patient.id) {
        return updatePatient(patient.id, payload);
      }
      return createPatient(payload);
    },
    onSuccess: () => {
      const successMessage = patient
        ? 'Patient updated successfully!'
        : 'Patient created successfully!';
      toast.success(successMessage);

      queryClient.invalidateQueries({ queryKey: ['patients'] });

      setTimeout(() => {
        onSave({});
      }, 1500);
    },
    onError: (error: any) => {
      const errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        (patient ? 'Failed to update patient.' : 'Failed to create patient.');
      toast.error(errorMsg);
    },
  });

  const onSubmit = (formData: any) => {
    const selectedGender = findMasterOption(genderOptions, formData.genderCode);
    const dateOfBirth = formData.dateOfBirth;

    const hospitalId = getCurrentHospitalId() || '';
    if (!hospitalId) {
      toast.error('Please select a hospital before registering a patient.');
      return;
    }

    if (!selectedGender) {
      toast.error('Please select a valid gender.');
      return;
    }

    if (!dateOfBirth) {
      toast.error('Please provide date of birth.');
      return;
    }

    const patientPayload: Record<string, unknown> = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      phone: formData.phone,
      dateOfBirth,
      genderCode: selectedGender.commonCode,
      address: formData.address || undefined,
      emergencyContact: formData.emergencyContact || undefined,
    };

    if (formData.email) {
      patientPayload.email = formData.email;
    }

    if (formData.emergencyPhone) {
      patientPayload.emergencyPhone = formData.emergencyPhone;
    }

    if (!patient) {
      patientPayload.hospitalId = hospitalId;
    }

    const payload = {
      patientPayload,
      ...(!patient ? { patientDocumentPayload: [] } : {}),
    };

    mutation.mutate(payload);
  };

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {patient ? 'Edit Patient' : 'Add New Patient'}
                </h2>
                <p className="text-sm text-gray-500">
                  {patient
                    ? 'Update patient identity and demographics'
                    : 'Fast registration for patient identity only'}
                </p>
              </div>
            </div>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            {/* Patient ID Display */}
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-blue-900">Patient ID</p>
                  <p className="text-lg font-bold text-blue-700">{watch('patientId')}</p>
                </div>
              </div>
            </div>

            {/* Personal Information */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Identity & Demographics</h3>
              <p className="text-sm text-gray-500 mb-4">
                Visit, billing, insurance, admission, and clinical details are captured in their own
                workflows.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name *
                  </label>
                  <Controller
                    name="firstName"
                    control={control}
                    rules={{ required: 'First name is required' }}
                    render={({ field }) => (
                      <input
                        type="text"
                        {...field}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name *
                  </label>
                  <Controller
                    name="lastName"
                    control={control}
                    rules={{ required: 'Last name is required' }}
                    render={({ field }) => (
                      <input
                        type="text"
                        {...field}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email <span className="text-gray-400">(optional)</span>
                  </label>
                  <Controller
                    name="email"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="email"
                        {...field}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                  <Controller
                    name="phone"
                    control={control}
                    rules={{
                      required: 'Phone is required',
                      pattern: {
                        value: /^\d{10}$/,
                        message: 'Phone must be 10 digits',
                      },
                    }}
                    render={({ field }) => (
                      <>
                        <input
                          type="text"
                          {...field}
                          required
                          className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.phone ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                        />
                        {errors.phone && (
                          <p className="text-xs text-red-600 mt-1">
                            {errors.phone.message as string}
                          </p>
                        )}
                      </>
                    )}
                  />
                  <p className="text-xs text-gray-500 mt-1">Required for patient identification</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date of Birth *
                  </label>
                  <Controller
                    name="dateOfBirth"
                    control={control}
                    rules={{ required: 'Date of birth is required' }}
                    render={({ field }) => (
                      <>
                        <input
                          type="date"
                          {...field}
                          required
                          className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.dateOfBirth ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                        />
                        {errors.dateOfBirth && (
                          <p className="text-xs text-red-600 mt-1">
                            {errors.dateOfBirth.message as string}
                          </p>
                        )}
                      </>
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Age <span className="text-gray-400">(auto-calculated)</span>
                  </label>
                  <Controller
                    name="age"
                    control={control}
                    render={({ field }) => (
                      <>
                        <input
                          type="number"
                          inputMode="numeric"
                          {...field}
                          readOnly
                          aria-readonly="true"
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 text-gray-700"
                        />
                        <p className="text-xs text-gray-500 mt-1">Calculated from date of birth.</p>
                      </>
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                  <Controller
                    name="genderCode"
                    control={control}
                    rules={{ required: 'Gender is required' }}
                    render={({ field }) => (
                      <select
                        {...field}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select Gender</option>
                        {genderOptions.map((option) => (
                          <option key={option.id} value={option.commonCode}>
                            {option.commonDesc}
                          </option>
                        ))}
                      </select>
                    )}
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address <span className="text-gray-400">(optional)</span>
                </label>
                <Controller
                  name="address"
                  control={control}
                  render={({ field }) => (
                    <textarea
                      {...field}
                      rows={2}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  )}
                />
              </div>
            </div>

            {/* Emergency Contact */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">
                Emergency Contact{' '}
                <span className="text-sm font-normal text-gray-400">(optional)</span>
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Can be completed later without blocking registration.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Name
                  </label>
                  <Controller
                    name="emergencyContact"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="text"
                        {...field}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Phone
                  </label>
                  <Controller
                    name="emergencyPhone"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="tel"
                        {...field}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center space-x-2 transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>{patient ? 'Update Patient' : 'Add Patient'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
