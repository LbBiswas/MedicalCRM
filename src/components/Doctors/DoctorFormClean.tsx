import { useEffect, useState, useRef } from 'react';
import { X, Save, User, Loader2, ChevronDown, Check } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { Doctor } from '../../types';
import { createDoctor, getDepartment } from '../../services/api';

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
  hospitalId: string;
}

interface DepartmentData {
  deptId: string;
  hospitalId: string;
  name: string;
  description: string;
  location: string;
  phone: string;
  headDoctorId: string | null;
}

interface DepartmentResponse {
  content: DepartmentData[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
}

interface DoctorFormProps {
  doctor?: Doctor;
  onSave: (doctor: Partial<Doctor>) => void;
  onCancel: () => void;
}

export default function DoctorForm({ doctor, onSave, onCancel }: DoctorFormProps) {
  const queryClient = useQueryClient();
  const [isSpecializationDropdownOpen, setIsSpecializationDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [hospitalCode, setHospitalCode] = useState<string>('');
  
  // Pagination for departments
  const page = 0;
  const size = 10;
  
  console.log('Hospital Code:', hospitalCode);
  useEffect(() => {
    const code = sessionStorage.getItem('selectedHospitalId') || '';
    setHospitalCode(code);
  }, []);
  
  // Get hospitalId from session storage
  const hospitalId = sessionStorage.getItem('selectedHospitalId') || '';

  const queryBody = {
    page,
    size,
    hospitalId: hospitalCode,
  };

  const {
    data: departmentData,
    isLoading: departmentLoading,
    isError: departmentError
  } = useQuery<DepartmentResponse>({
    queryKey: ['departments', hospitalCode],
    queryFn: () => getDepartment(queryBody),
    staleTime: 1000 * 60,
    enabled: !!hospitalCode,
  });

  // Log department data for debugging
  useEffect(() => {
    console.log('Departments data:', departmentData);
    console.log('Departments Loading:', departmentLoading);
    console.log('Departments Error:', departmentError);
    if (departmentData?.content) {
      console.log('Available departments:', departmentData.content.map(dept => ({ id: dept.deptId, name: dept.name })));
    }
  }, [departmentData, departmentLoading, departmentError]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsSpecializationDropdownOpen(false);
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
    formState: { errors, isValid }
  } = useForm<DoctorFormData>({
    defaultValues: {
      firstName: doctor?.firstName || '',
      lastName: doctor?.lastName || '',
      email: doctor?.email || '',
      phone: doctor?.phone || '',
      specializations: doctor?.specialization ? [doctor.specialization] : [],
      licenseNumber: doctor?.licenseNumber || '',
      department: doctor?.department || '', 
      experience: doctor?.experience || 0,
      consultationCharge: doctor?.consultationCharge || 0,
      hospitalId: hospitalId,
    },
    mode: 'onChange'
  });

  // Register specializations field with validation
  useEffect(() => {
    register('specializations', { 
      required: 'Please select at least one specialization',
      validate: (value) => value && value.length > 0 ? true : 'Please select at least one specialization'
    });
  }, [register]);


  const watchedSpecializations = watch('specializations');


  const createDoctorMutation = useMutation({
    mutationFn: (data: DoctorFormData) => createDoctor(data),
    onSuccess: (response) => {
      toast.success('Doctor created successfully!');
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      onSave(response);
    },
    onError: (error: any) => {
      console.error('Error creating doctor:', error);
      toast.error(error?.response?.data?.message || 'Failed to create doctor. Please try again.');
    },
  });

  const onSubmit = (data: DoctorFormData) => {
    if (!hospitalId) {
      toast.error('No hospital selected. Please select a hospital first.');
      return;
    }
    
    const payload = {
      ...data,
      hospitalId,
      // Ensure specializations is an array
      specializations: Array.isArray(data.specializations) ? data.specializations : [data.specializations].filter(Boolean)
    };
    
    console.log('Submitting doctor data:', payload);
    createDoctorMutation.mutate(payload);
  };

  const handleSpecializationChange = (specialization: string) => {
    const currentSpecializations = watchedSpecializations || [];
    const isSelected = currentSpecializations.includes(specialization);
    
    if (isSelected) {
     
      const updated = currentSpecializations.filter(s => s !== specialization);
      setValue('specializations', updated, { shouldValidate: true });
    } else {
    
      const updated = [...currentSpecializations, specialization];
      setValue('specializations', updated, { shouldValidate: true });
    }
  };

  const specializations = [
    'Cardiology', 'Pulmonology', 'Neurology', 'Pediatrics', 'Orthopedics',
    'Dermatology', 'Psychiatry', 'Radiology', 'Anesthesiology', 'Emergency Medicine',
    'General Surgery', 'Internal Medicine', 'Obstetrics & Gynecology'
  ];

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
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  First Name *
                </label>
                <input
                  type="text"
                  {...register('firstName', { 
                    required: 'First name is required',
                    minLength: { value: 2, message: 'First name must be at least 2 characters' }
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.firstName && (
                  <p className="text-red-500 text-xs mt-1">{errors.firstName.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name *
                </label>
                <input
                  type="text"
                  {...register('lastName', { 
                    required: 'Last name is required',
                    minLength: { value: 2, message: 'Last name must be at least 2 characters' }
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.lastName && (
                  <p className="text-red-500 text-xs mt-1">{errors.lastName.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  {...register('email', { 
                    required: 'Email is required',
                    pattern: { 
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address'
                    }
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone *
                </label>
                <input
                  type="tel"
                  {...register('phone', { 
                    required: 'Phone number is required',
                    pattern: { 
                      value: /^[0-9]{10,15}$/,
                      message: 'Phone number must be 10-15 digits'
                    }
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
                    onClick={() => setIsSpecializationDropdownOpen(!isSpecializationDropdownOpen)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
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
                      {watchedSpecializations && watchedSpecializations.length > 0 ? (
                        watchedSpecializations.map((spec, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-md"
                          >
                            {spec}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSpecializationChange(spec);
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
                      {specializations.map((spec) => (
                        <label
                          key={spec}
                          className="flex items-center px-3 py-2 hover:bg-gray-50 cursor-pointer transition-colors"
                          onClick={(e) => e.stopPropagation()}
                          role="option"
                          aria-selected={watchedSpecializations?.includes(spec) || false}
                        >
                          <input
                            type="checkbox"
                            checked={watchedSpecializations?.includes(spec) || false}
                            onChange={() => handleSpecializationChange(spec)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mr-3"
                            tabIndex={-1}
                          />
                          <span className="text-sm text-gray-900 flex-1">{spec}</span>
                          {watchedSpecializations?.includes(spec) && (
                            <Check className="w-4 h-4 text-blue-600 ml-2" />
                          )}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                {errors.specializations && (
                  <p className="text-red-500 text-xs mt-1">{errors.specializations.message}</p>
                )}
                {watchedSpecializations && watchedSpecializations.length === 0 && (
                  <p className="text-red-500 text-xs mt-1">Please select at least one specialization</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department *
                </label>
                <select
                  {...register('department', { required: 'Department is required' })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={departmentLoading}
                >
                  <option value="">
                    {departmentLoading ? 'Loading departments...' : 'Select Department'}
                  </option>
                  {departmentData?.content?.map((dept: DepartmentData) => (
                    <option key={dept.deptId} value={dept.deptId}>
                      {dept.name}
                    </option>
                  ))}
                </select>
                {departmentLoading && (
                  <p className="text-blue-500 text-xs mt-1">Loading departments...</p>
                )}
                {departmentError && (
                  <p className="text-red-500 text-xs mt-1">Failed to load departments</p>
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
                    minLength: { value: 3, message: 'License number must be at least 3 characters' }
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
                    max: { value: 50, message: 'Experience cannot exceed 50 years' }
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
                    min: { value: 0, message: 'Consultation charge cannot be negative' }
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

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              disabled={createDoctorMutation.isPending}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createDoctorMutation.isPending || !isValid || !watchedSpecializations?.length}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50"
            >
              {createDoctorMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>
                {createDoctorMutation.isPending 
                  ? 'Creating...' 
                  : doctor ? 'Update Doctor' : 'Add Doctor'
                }
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
