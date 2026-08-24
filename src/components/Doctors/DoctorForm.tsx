import { useEffect, useMemo, useRef, useState } from 'react';
import { X, Save, User, Loader2, ChevronDown, Check, Plus, Minus, Calendar } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import type { Doctor } from '../../types';
import type { DepartmentDto, DoctorDto, SpecializationDto } from '../../types/api';
import {
  createDoctorWithAccount,
  updateDoctor,
  searchDepartments,
  searchSpecializations,
  type DoctorProvisionWithAccountPayload,
} from '../../services/api';
import { getCurrentHospitalId } from '../../utils/hospitalManager';

interface DoctorFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specializations: string[];
  licenseNumber: string;
  department: string;
  experience: number;
  consultationCharge: number;
  accountUsername: string;
  temporaryPassword: string;
  employeeId: string;
  hospitalId: string;
  degrees: {
    degreeName: string;
    institute: string;
    yearOfPassing: number;
    licenseCode: string;
  }[];
}

type DoctorFormDoctor = Partial<Doctor> & Partial<DoctorDto>;

type SpecializationOption = SpecializationDto & {
  departmentDTO?: {
    id: string;
    name: string;
    active: boolean;
  } | null;
};

type DoctorPayload = {
  hospitalId: string;
  departmentId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  experienceYears: number;
  consultationCharge: number;
  degrees: DoctorFormData['degrees'];
  specializationIds: string[];
  active: boolean;
};

type DoctorUpdatePayload = Omit<DoctorPayload, 'hospitalId'>;

type ApiErrorLike = {
  readonly response?: {
    readonly data?: {
      readonly message?: string;
      readonly error?: string;
    };
  };
  readonly message?: string;
};

interface DoctorFormProps {
  doctor?: DoctorFormDoctor;
  onSave: (doctor: Partial<Doctor>) => void;
  onCancel: () => void;
}

const getSpecializationLabel = (
  specialization: Pick<
    SpecializationDto,
    'speciality' | 'name' | 'nameSpecialization' | 'nameSpecilization'
  >
): string =>
  specialization.speciality ||
  specialization.name ||
  specialization.nameSpecialization ||
  specialization.nameSpecilization ||
  'Unnamed Specialization';

const getErrorMessage = (error: unknown, fallback: string): string => {
  const apiError = error as ApiErrorLike;
  return (
    apiError.response?.data?.message ??
    apiError.response?.data?.error ??
    apiError.message ??
    fallback
  );
};

export default function DoctorForm({ doctor, onSave, onCancel }: DoctorFormProps) {
  const queryClient = useQueryClient();
  const [isSpecializationDropdownOpen, setIsSpecializationDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [hospitalCode, setHospitalCode] = useState<string>('');
  const [openYearPicker, setOpenYearPicker] = useState<number | null>(null);

  const doctorDepartmentId =
    typeof doctor?.department === 'object'
      ? doctor.department.id
      : doctor?.departmentId ||
        doctor?.departmentDTO?.id ||
        (typeof doctor?.department === 'string' ? doctor.department : '');
  const doctorExperience = doctor?.experienceYears ?? doctor?.experience ?? 0;

  const [degrees, setDegrees] = useState<
    {
      degreeName: string;
      institute: string;
      yearOfPassing: number;
      licenseCode: string;
    }[]
  >([
    {
      degreeName: '',
      institute: '',
      yearOfPassing: new Date().getFullYear(),
      licenseCode: '',
    },
  ]);

  useEffect(() => {
    if (doctor?.degrees?.length) {
      setDegrees(
        doctor.degrees.map((degree) => ({
          degreeName: degree.degreeName,
          institute: degree.institute,
          yearOfPassing: degree.yearOfPassing,
          licenseCode: degree.licenseCode,
        }))
      );
    }
  }, [doctor]);

  useEffect(() => {
    const code = getCurrentHospitalId() || '';
    setHospitalCode(code);
  }, []);

  // Listen for hospital change events
  useEffect(() => {
    const handleHospitalChange = (event: CustomEvent) => {
      const newHospitalCode = event.detail?.hospitalCode;
      if (newHospitalCode && newHospitalCode !== hospitalCode) {
        setHospitalCode(newHospitalCode);
      }
    };

    window.addEventListener('hospitalChange', handleHospitalChange as EventListener);

    return () => {
      window.removeEventListener('hospitalChange', handleHospitalChange as EventListener);
    };
  }, [hospitalCode]);

  const {
    data: departmentData,
    isLoading: departmentLoading,
    isError: departmentError,
    refetch: refetchDepartments,
  } = useQuery({
    queryKey: ['departments', 'mdm', 'doctor-form', hospitalCode],
    queryFn: () =>
      searchDepartments({
        status: 'ACTIVE',
        page: 0,
        size: 100,
        sortBy: 'name',
        sortDirection: 'asc',
      }),
    staleTime: 1000 * 60,
    enabled: !!hospitalCode,
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsSpecializationDropdownOpen(false);
      }

      if (!(event.target as Element).closest('.year-picker-container')) {
        setOpenYearPicker(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isValid },
  } = useForm<DoctorFormData>({
    defaultValues: {
      firstName: doctor?.firstName || '',
      lastName: doctor?.lastName || '',
      email: doctor?.email || '',
      phone: doctor?.phone || '',
      specializations: doctor?.specializations?.map((spec) => spec.id) || [],
      licenseNumber: doctor?.degrees?.[0]?.licenseCode || '',
      department: doctorDepartmentId,
      experience: doctorExperience,
  consultationCharge: doctor?.consultationCharge || 0,
      accountUsername: '',
      temporaryPassword: '',
      employeeId: '',
      hospitalId: hospitalCode,
      degrees: doctor?.degrees?.length
        ? doctor.degrees.map((degree) => ({
            degreeName: degree.degreeName,
            institute: degree.institute,
            yearOfPassing: degree.yearOfPassing,
            licenseCode: degree.licenseCode,
          }))
        : [
            {
              degreeName: '',
              institute: '',
              yearOfPassing: new Date().getFullYear(),
              licenseCode: '',
            },
          ],
    },
    mode: 'onChange',
  });

  const selectedDepartmentId = watch('department');
  const watchedSpecializations = watch('specializations');

  const activeDepartments = useMemo(() => departmentData?.content ?? [], [departmentData?.content]);
  const currentDoctorDepartment =
    doctorDepartmentId &&
    doctor?.departmentDTO &&
    !activeDepartments.some((department) => department.id === doctorDepartmentId)
      ? ({
          id: doctor.departmentDTO.id,
          hospitalId: doctor.hospitalId ?? hospitalCode,
          deptCode: '',
          name: doctor.departmentDTO.name,
          description: null,
          location: null,
          phone: null,
          headDoctorId: null,
          active: doctor.departmentDTO.active,
          status: doctor.departmentDTO.active ? 'ACTIVE' : 'INACTIVE',
        } satisfies DepartmentDto)
      : null;
  const departments = useMemo(() => {
    if (!currentDoctorDepartment) return activeDepartments;
    return [
      currentDoctorDepartment,
      ...activeDepartments.filter((department) => department.id !== currentDoctorDepartment.id),
    ];
  }, [activeDepartments, currentDoctorDepartment]);

  const {
    data: specializationData,
    isLoading: specializationLoading,
    isError: specializationError,
    refetch: refetchSpecializations,
  } = useQuery({
    queryKey: ['specializations', 'mdm', 'doctor-form', selectedDepartmentId],
    queryFn: () =>
      searchSpecializations({
        departmentId: selectedDepartmentId,
        status: 'ACTIVE',
        page: 0,
        size: 100,
        sortBy: 'name',
        sortDirection: 'asc',
      }),
    staleTime: 1000 * 60,
    enabled: !!selectedDepartmentId,
  });

  const activeSpecializations = useMemo<SpecializationOption[]>(
    () => specializationData?.content ?? [],
    [specializationData?.content]
  );
  const currentDoctorSpecializations = useMemo<SpecializationOption[]>(() => {
    if (!doctor?.specializations?.length) return [];
    return doctor.specializations
      .filter(
        (specialization) =>
          !activeSpecializations.some(
            (activeSpecialization) => activeSpecialization.id === specialization.id
          )
      )
      .map((specialization) => ({
        ...specialization,
        hospitalId: doctor.hospitalId ?? hospitalCode,
        departmentId: doctorDepartmentId,
        speciality: getSpecializationLabel(specialization),
      }));
  }, [
    activeSpecializations,
    doctor?.hospitalId,
    doctor?.specializations,
    doctorDepartmentId,
    hospitalCode,
  ]);
  const specializations = useMemo(
    () => [...currentDoctorSpecializations, ...activeSpecializations],
    [activeSpecializations, currentDoctorSpecializations]
  );

  useEffect(() => {
    register('specializations', {
      required: 'Please select at least one specialization',
      validate: (value) =>
        value && value.length > 0 ? true : 'Please select at least one specialization',
    });
  }, [register]);

  useEffect(() => {
    if (doctor) {
      const formData = {
        firstName: doctor.firstName || '',
        lastName: doctor.lastName || '',
        email: doctor.email || '',
        phone: doctor.phone || '',
        specializations: doctor.specializations?.map((spec) => spec.id) || [],
        licenseNumber: doctor.degrees?.[0]?.licenseCode || '',
        department: doctorDepartmentId,
        experience: doctorExperience,
        consultationCharge: doctor.consultationCharge || 0,
        accountUsername: '',
        temporaryPassword: '',
        employeeId: '',
        hospitalId: hospitalCode,
        degrees: doctor.degrees?.length
          ? doctor.degrees.map((degree) => ({
              degreeName: degree.degreeName,
              institute: degree.institute,
              yearOfPassing: degree.yearOfPassing,
              licenseCode: degree.licenseCode,
            }))
          : [
              {
                degreeName: '',
                institute: '',
                yearOfPassing: new Date().getFullYear(),
                licenseCode: '',
              },
            ],
      };

      reset(formData);
    }
  }, [doctor, reset, hospitalCode, doctorDepartmentId, doctorExperience]);

  const createDoctorMutation = useMutation({
    mutationFn: (data: DoctorProvisionWithAccountPayload) => createDoctorWithAccount(data),
    onSuccess: () => {
      toast.success('Doctor profile and login account provisioned successfully!');

      queryClient.invalidateQueries({ queryKey: ['doctors'] });

      setTimeout(() => {
        onSave({});
      }, 1500);
    },
    onError: (error: unknown) =>
      toast.error(getErrorMessage(error, 'Failed to register doctor. Please try again.')),
  });

  // Update doctor mutation
  const updateDoctorMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: DoctorUpdatePayload }) => updateDoctor(id, data),
    onSuccess: () => {
      toast.success('Doctor updated successfully!');

      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      queryClient.invalidateQueries({ queryKey: ['doctor', doctor?.id] });

      setTimeout(() => {
        onSave({});
      }, 1500);
    },
    onError: (error: unknown) =>
      toast.error(getErrorMessage(error, 'Failed to update doctor. Please try again.')),
  });

  const previousDepartmentRef = useRef(selectedDepartmentId);

  useEffect(() => {
    if (previousDepartmentRef.current && previousDepartmentRef.current !== selectedDepartmentId) {
      setValue('specializations', [], { shouldDirty: true, shouldValidate: true });
      setIsSpecializationDropdownOpen(false);
    }
    previousDepartmentRef.current = selectedDepartmentId;
  }, [selectedDepartmentId, setValue]);

  const onSubmit = (data: DoctorFormData) => {
    if (!hospitalCode) {
      toast.error('No hospital selected. Please select a hospital first.');
      return;
    }

    const payload: DoctorUpdatePayload = {
      departmentId: data.department,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      experienceYears: Number(data.experience) || 0,
      consultationCharge: Number(data.consultationCharge) || 0,
      specializationIds: Array.isArray(data.specializations)
        ? data.specializations
        : [data.specializations].filter(Boolean),
      active: true,
      degrees: data.degrees.filter(
        (degree) =>
          degree.degreeName.trim() !== '' ||
          degree.institute.trim() !== '' ||
          degree.licenseCode.trim() !== ''
      ),
    };

    if (doctor?.id) {
      updateDoctorMutation.mutate({ id: doctor.id, data: payload });
    } else {
      createDoctorMutation.mutate({
        doctor: { ...payload, hospitalId: hospitalCode },
        account: {
          mode: 'create',
          username: data.accountUsername.trim(),
          email: data.email.trim(),
          phone: data.phone.trim(),
          fullName: `${data.firstName.trim()} ${data.lastName.trim()}`.trim(),
          password: data.temporaryPassword,
          employeeId: data.employeeId.trim() || undefined,
        },
      });
    }
  };

  const handleSpecializationChange = (specializationId: string) => {
    const currentSpecializations = watchedSpecializations || [];
    const isSelected = currentSpecializations.includes(specializationId);

    if (isSelected) {
      const updated = currentSpecializations.filter((s) => s !== specializationId);
      setValue('specializations', updated, { shouldValidate: true });
    } else {
      const updated = [...currentSpecializations, specializationId];
      setValue('specializations', updated, { shouldValidate: true });
    }
  };

  const getSpecializationName = (specializationId: string): string => {
    const specialization = specializations.find((spec) => spec.id === specializationId);
    return specialization ? getSpecializationLabel(specialization) : specializationId;
  };

  const addDegreeRow = () => {
    const newDegrees = [
      ...degrees,
      {
        degreeName: '',
        institute: '',
        yearOfPassing: new Date().getFullYear(),
        licenseCode: '',
      },
    ];
    setDegrees(newDegrees);
    setValue('degrees', newDegrees);
  };

  const removeDegreeRow = (index: number) => {
    if (degrees.length > 1) {
      const newDegrees = degrees.filter((_, i) => i !== index);
      setDegrees(newDegrees);
      setValue('degrees', newDegrees);
    }
  };

  const handleDegreeChange = (
    index: number,
    field: keyof (typeof degrees)[0],
    value: string | number
  ) => {
    const newDegrees = [...degrees];
    newDegrees[index] = { ...newDegrees[index], [field]: value };
    setDegrees(newDegrees);
    setValue('degrees', newDegrees);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <User className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {doctor ? 'Edit Doctor' : 'Add New Doctor'}
              </h2>
              <p className="text-sm text-gray-500">
                {doctor ? 'Update doctor information' : 'Enter doctor details'}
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
          {/* Personal Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                <input
                  type="text"
                  {...register('firstName', {
                    required: 'First name is required',
                    minLength: { value: 2, message: 'First name must be at least 2 characters' },
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.firstName && (
                  <p className="text-red-500 text-xs mt-1">{errors.firstName.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                <input
                  type="text"
                  {...register('lastName', {
                    required: 'Last name is required',
                    minLength: { value: 2, message: 'Last name must be at least 2 characters' },
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.lastName && (
                  <p className="text-red-500 text-xs mt-1">{errors.lastName.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input
                  type="email"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address',
                    },
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                <input
                  type="tel"
                  {...register('phone', {
                    required: 'Phone number is required',
                    pattern: {
                      value: /^[0-9]{10,15}$/,
                      message: 'Phone number must be 10-15 digits',
                    },
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.phone && (
                  <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Professional Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Specializations * (Select multiple)
                </label>
                <div className="relative" ref={dropdownRef}>
                  {/* Custom Multi-Select Dropdown */}
                  <div
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 cursor-pointer bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[42px] flex items-center justify-between"
                    onClick={() => {
                      if (selectedDepartmentId) {
                        setIsSpecializationDropdownOpen(!isSpecializationDropdownOpen);
                      }
                    }}
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && selectedDepartmentId) {
                        e.preventDefault();
                        setIsSpecializationDropdownOpen(!isSpecializationDropdownOpen);
                      }
                      if (e.key === 'Escape') {
                        setIsSpecializationDropdownOpen(false);
                      }
                    }}
                    tabIndex={0}
                    role="combobox"
                    aria-expanded={isSpecializationDropdownOpen}
                    aria-haspopup="listbox"
                  >
                    <div className="flex flex-wrap gap-1">
                      {!selectedDepartmentId ? (
                        <span className="text-gray-500">Select a department first</span>
                      ) : watchedSpecializations && watchedSpecializations.length > 0 ? (
                        watchedSpecializations.map((specId, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-md"
                          >
                            {getSpecializationName(specId)}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSpecializationChange(specId);
                              }}
                              className="ml-1 text-blue-600 hover:text-blue-800"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-500">Select specializations...</span>
                      )}
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-400 transition-transform ${
                        isSpecializationDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>

                  {/* Dropdown Options */}
                  {isSpecializationDropdownOpen && (
                    <div
                      className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                      role="listbox"
                      aria-multiselectable="true"
                    >
                      {specializationLoading ? (
                        <div className="flex items-center justify-center py-4">
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          <span className="text-sm text-gray-500">Loading specializations...</span>
                        </div>
                      ) : specializationError ? (
                        <div className="px-3 py-2 text-sm text-red-600">
                          <div>Error loading specializations</div>
                          <button
                            type="button"
                            className="mt-1 font-medium underline"
                            onClick={() => refetchSpecializations()}
                          >
                            Retry
                          </button>
                        </div>
                      ) : specializations.length === 0 ? (
                        <div className="px-3 py-2 text-sm text-gray-500">
                          No specializations available for the selected department.
                        </div>
                      ) : (
                        specializations.map((spec) => (
                          <label
                            key={spec.id}
                            className="flex items-center px-3 py-2 hover:bg-gray-50 cursor-pointer transition-colors"
                            onClick={(e) => e.stopPropagation()}
                            role="option"
                            aria-selected={watchedSpecializations?.includes(spec.id) || false}
                          >
                            <input
                              type="checkbox"
                              checked={watchedSpecializations?.includes(spec.id) || false}
                              onChange={() => handleSpecializationChange(spec.id)}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mr-3"
                              tabIndex={-1}
                            />
                            <div className="flex-1">
                              <span className="text-sm text-gray-900">
                                {getSpecializationLabel(spec)}
                              </span>
                              <div className="text-xs text-gray-500">
                                {spec.departmentDTO?.name ||
                                  departments.find(
                                    (department) => department.id === spec.departmentId
                                  )?.name ||
                                  'Not Assigned'}
                                {spec.active === false && ' (inactive)'}
                              </div>
                            </div>
                            {watchedSpecializations?.includes(spec.id) && (
                              <Check className="w-4 h-4 text-blue-600 ml-2" />
                            )}
                          </label>
                        ))
                      )}
                    </div>
                  )}
                </div>
                {errors.specializations && (
                  <p className="text-red-500 text-xs mt-1">{errors.specializations.message}</p>
                )}
                {watchedSpecializations && watchedSpecializations.length === 0 && (
                  <p className="text-red-500 text-xs mt-1">
                    Please select at least one specialization
                  </p>
                )}
                {!selectedDepartmentId && (
                  <p className="text-gray-500 text-xs mt-1">
                    Select a department to load available specializations.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                <select
                  {...register('department', { required: 'Department is required' })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={departmentLoading}
                >
                  <option value="">
                    {departmentLoading ? 'Loading departments...' : 'Select Department'}
                  </option>
                  {departments.map((dept) => (
                    <option
                      key={dept.id}
                      value={dept.id}
                      disabled={dept.active === false && dept.id !== doctorDepartmentId}
                    >
                      {dept.name}
                      {dept.active === false ? ' (inactive)' : ''}
                    </option>
                  ))}
                </select>
                {departmentLoading && (
                  <p className="text-blue-500 text-xs mt-1">Loading departments...</p>
                )}
                {departmentError && (
                  <p className="text-red-500 text-xs mt-1">
                    Failed to load departments.{' '}
                    <button
                      type="button"
                      className="font-medium underline"
                      onClick={() => refetchDepartments()}
                    >
                      Retry
                    </button>
                  </p>
                )}
                {!departmentLoading && !departmentError && departments.length === 0 && (
                  <p className="text-amber-600 text-xs mt-1">No departments available.</p>
                )}
                {errors.department && (
                  <p className="text-red-500 text-xs mt-1">{errors.department.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  License Number *
                </label>
                <input
                  type="text"
                  {...register('licenseNumber', {
                    required: 'License number is required',
                    minLength: {
                      value: 3,
                      message: 'License number must be at least 3 characters',
                    },
                  })}
                  placeholder="e.g., MD12345"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.licenseNumber && (
                  <p className="text-red-500 text-xs mt-1">{errors.licenseNumber.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Experience (Years) *
                </label>
                <input
                  type="number"
                  {...register('experience', {
                    required: 'Experience is required',
                    min: { value: 0, message: 'Experience cannot be negative' },
                    max: { value: 50, message: 'Experience cannot exceed 50 years' },
                  })}
                  min="0"
                  max="50"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.experience && (
                  <p className="text-red-500 text-xs mt-1">{errors.experience.message}</p>
                )}
              </div>
            </div>
          </div>
          {/* {Degree} */}

          {/* Consultation Charge */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Consultation Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Consultation Charge (₹) *
                </label>
                <input
                  type="number"
                  {...register('consultationCharge', {
                    required: 'Consultation charge is required',
                    min: { value: 0, message: 'Consultation charge cannot be negative' },
                  })}
                  min="0"
                  step="50"
                  placeholder="e.g., 500"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.consultationCharge && (
                  <p className="text-red-500 text-xs mt-1">{errors.consultationCharge.message}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">Amount charged per consultation</p>
              </div>
            </div>
          </div>

          {/* Educational Information */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Educational Information</h3>
              <button
                type="button"
                onClick={addDegreeRow}
                className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Degree</span>
              </button>
            </div>

            <div className="space-y-4">
              {degrees.map((degree, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-medium text-gray-700">Degree {index + 1}</h4>
                    {degrees.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeDegreeRow(index)}
                        className="text-red-600 hover:text-red-700 p-1"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Degree Name *
                      </label>
                      <input
                        type="text"
                        value={degree.degreeName}
                        onChange={(e) => handleDegreeChange(index, 'degreeName', e.target.value)}
                        placeholder="e.g., MBBS, MD"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Institute *
                      </label>
                      <input
                        type="text"
                        value={degree.institute}
                        onChange={(e) => handleDegreeChange(index, 'institute', e.target.value)}
                        placeholder="Institute name"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div className="relative year-picker-container" style={{ zIndex: 60 }}>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Year of Passing *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={degree.yearOfPassing}
                          readOnly
                          onClick={() => setOpenYearPicker(openYearPicker === index ? null : index)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
                          placeholder="Select year"
                        />
                        <Calendar className="absolute right-3 top-2 w-4 h-4 text-gray-400 pointer-events-none" />

                        {openYearPicker === index && (
                          <div
                            className="absolute z-50 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-xl max-h-24 overflow-y-auto"
                            style={{
                              boxShadow:
                                '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                              zIndex: 9999,
                            }}
                          >
                            <div className="grid grid-cols-3 gap-1 p-2">
                              {Array.from({ length: new Date().getFullYear() - 1949 }, (_, i) => {
                                const year = new Date().getFullYear() - i;
                                return (
                                  <button
                                    key={year}
                                    type="button"
                                    onClick={() => {
                                      handleDegreeChange(index, 'yearOfPassing', year);
                                      setOpenYearPicker(null);
                                    }}
                                    className={`px-2 py-1 text-xs rounded hover:bg-blue-100 transition-colors ${
                                      degree.yearOfPassing === year
                                        ? 'bg-blue-500 text-white'
                                        : 'text-gray-700'
                                    }`}
                                  >
                                    {year}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        License Code *
                      </label>
                      <input
                        type="text"
                        value={degree.licenseCode}
                        onChange={(e) => handleDegreeChange(index, 'licenseCode', e.target.value)}
                        placeholder="License code"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {!doctor && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Doctor Login Account</h3>
              <div className="rounded-lg border border-blue-100 bg-blue-50 p-4 mb-4">
                <p className="text-sm text-blue-800">
                  A doctor profile and login account will be provisioned together. The temporary
                  password is submitted only to the backend and is not stored in the browser.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Login Username *
                  </label>
                  <input
                    type="text"
                    autoComplete="off"
                    {...register('accountUsername', {
                      required: 'Login username is required',
                      minLength: {
                        value: 3,
                        message: 'Login username must be at least 3 characters',
                      },
                      maxLength: {
                        value: 80,
                        message: 'Login username cannot exceed 80 characters',
                      },
                    })}
                    placeholder="e.g., dr.raj.kumar"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {errors.accountUsername && (
                    <p className="text-red-500 text-xs mt-1">{errors.accountUsername.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Employee ID
                  </label>
                  <input
                    type="text"
                    autoComplete="off"
                    {...register('employeeId', {
                      maxLength: {
                        value: 80,
                        message: 'Employee ID cannot exceed 80 characters',
                      },
                    })}
                    placeholder="Optional employee identifier"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {errors.employeeId && (
                    <p className="text-red-500 text-xs mt-1">{errors.employeeId.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Temporary Password *
                  </label>
                  <input
                    type="password"
                    autoComplete="new-password"
                    {...register('temporaryPassword', {
                      required: 'Temporary password is required',
                      minLength: {
                        value: 10,
                        message: 'Password must be at least 10 characters',
                      },
                      maxLength: {
                        value: 128,
                        message: 'Password cannot exceed 128 characters',
                      },
                      validate: (value) =>
                        /[A-Z]/.test(value) && /[a-z]/.test(value) && /[0-9]/.test(value)
                          ? true
                          : 'Password must include uppercase, lowercase and number',
                    })}
                    placeholder="Temporary password"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {errors.temporaryPassword && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.temporaryPassword.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              disabled={createDoctorMutation.isPending || updateDoctorMutation.isPending}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                createDoctorMutation.isPending ||
                updateDoctorMutation.isPending ||
                !isValid ||
                !watchedSpecializations?.length
              }
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50"
            >
              {createDoctorMutation.isPending || updateDoctorMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>
                {createDoctorMutation.isPending || updateDoctorMutation.isPending
                  ? doctor
                    ? 'Updating...'
                    : 'Creating...'
                  : doctor
                    ? 'Update Doctor'
                    : 'Add Doctor'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
