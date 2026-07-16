import { useEffect, useState, useRef } from 'react';
import { X, Save, User, Loader2, ChevronDown, Check, Plus, Minus, Calendar } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { Doctor } from '../../types';
import { createDoctor, updateDoctor, getDepartmentByHospitalId, getSpecialization } from '../../services/api';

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
  degrees: {
    degreeName: string;
    institute: string;
    yearOfPassing: number;
    licenseCode: string;
  }[];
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
  message: string;
  success: boolean;
  data: DepartmentData[];
}

interface SpecializationData {
  id: string;
  hospitalId: string;
  speciality: string;
  departmentDTO: {
    id: string;
    hospitalId: string;
    name: string;
    description: string;
    location: string;
    phone: string;
    active: boolean;
  };
}

interface SpecializationResponse {
  message: string;
  success: boolean;
  data: {
    content: SpecializationData[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    first: boolean;
    last: boolean;
    hasNext: boolean;
    hasPrevious: boolean;
  };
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
  const [openYearPicker, setOpenYearPicker] = useState<number | null>(null);

  const [degrees, setDegrees] = useState<{
    degreeName: string;
    institute: string;
    yearOfPassing: number;
    licenseCode: string;
  }[]>([{
    degreeName: '',
    institute: '',
    yearOfPassing: new Date().getFullYear(),
    licenseCode: ''
  }]);

  useEffect(() => {
    if (doctor?.degrees?.length) {
      setDegrees(doctor.degrees.map(degree => ({
        degreeName: degree.degreeName,
        institute: degree.institute,
        yearOfPassing: degree.yearOfPassing,
        licenseCode: degree.licenseCode
      })));
    }
  }, [doctor]);

  const page = 0;
  const size = 1000;
  
  console.log('Hospital Code:', hospitalCode);
  useEffect(() => {
    const code = sessionStorage.getItem('hospitalCode') || 'HOSP3';
    setHospitalCode(code);
  }, []);

  // Listen for hospital change events
  useEffect(() => {
    const handleHospitalChange = (event: CustomEvent) => {
      const newHospitalCode = event.detail?.hospitalCode;
      if (newHospitalCode && newHospitalCode !== hospitalCode) {
        setHospitalCode(newHospitalCode);
        console.log('DoctorForm: Hospital changed to', newHospitalCode);
      }
    };

    // Cast to any to handle TypeScript event listener typing
    window.addEventListener('hospitalChange', handleHospitalChange as any);
    
    return () => {
      window.removeEventListener('hospitalChange', handleHospitalChange as any);
    };
  }, [hospitalCode]);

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
    queryFn: () => getDepartmentByHospitalId(hospitalCode),
    staleTime: 1000 * 60,
    enabled: !!hospitalCode,
  });

  const {
    data: specializationData,
    isLoading: specializationLoading,
    isError: specializationError
  } = useQuery<SpecializationResponse>({
    queryKey: ['specializations', hospitalCode],
    queryFn: () => getSpecialization(queryBody),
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
    formState: { errors, isValid }
  } = useForm<DoctorFormData>({
    defaultValues: {
      firstName: doctor?.firstName || '',
      lastName: doctor?.lastName || '',
      email: doctor?.email || '',
      phone: doctor?.phone || '',
      specializations: doctor?.specializations?.map(spec => spec.id) || [],
      licenseNumber: doctor?.degrees?.[0]?.licenseCode || '',
      department: typeof doctor?.department === 'object' ? doctor.department.id : doctor?.department || '',
      experience: doctor?.experience || 0,
      consultationCharge: doctor?.consultationCharge || 0,
      hospitalId: hospitalCode,
      degrees: doctor?.degrees?.length ? doctor.degrees.map(degree => ({
        degreeName: degree.degreeName,
        institute: degree.institute,
        yearOfPassing: degree.yearOfPassing,
        licenseCode: degree.licenseCode
      })) : [{
        degreeName: '',
        institute: '',
        yearOfPassing: new Date().getFullYear(),
        licenseCode: ''
      }],
    },
    mode: 'onChange'
  });

  useEffect(() => {
    register('specializations', { 
      required: 'Please select at least one specialization',
      validate: (value) => value && value.length > 0 ? true : 'Please select at least one specialization'
    });
  }, [register]);

  useEffect(() => {
    if (doctor) {
      console.log('Updating form with doctor data:', doctor);
      
      const formData = {
        firstName: doctor.firstName || '',
        lastName: doctor.lastName || '',
        email: doctor.email || '',
        phone: doctor.phone || '',
        specializations: doctor.specializations?.map(spec => spec.id) || [],
        licenseNumber: doctor.degrees?.[0]?.licenseCode || '',
        department: typeof doctor.department === 'object' ? doctor.department.id : doctor.department || '',
        experience: doctor.experience || 0,
        consultationCharge: doctor.consultationCharge || 0,
        hospitalId: hospitalCode,
        degrees: doctor.degrees?.length ? doctor.degrees.map(degree => ({
          degreeName: degree.degreeName,
          institute: degree.institute,
          yearOfPassing: degree.yearOfPassing,
          licenseCode: degree.licenseCode
        })) : [{
          degreeName: '',
          institute: '',
          yearOfPassing: new Date().getFullYear(),
          licenseCode: ''
        }]
      };
      
      reset(formData);
    }
  }, [doctor, reset, hospitalCode]);

  const watchedSpecializations = watch('specializations');

 
  const createDoctorMutation = useMutation({
    mutationFn: (data: DoctorFormData) => createDoctor(data),
    onSuccess: (response) => {
      console.log('Doctor creation response:', response);
      
    
      toast.success(response?.message || 'Doctor registered successfully!');

      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      
      setTimeout(() => {
        onSave(response?.data || response);
      }, 1500); 
    },
    onError: (error: any) => {
      console.error('Error creating doctor:', error?.response?.data?.message);

      const errorMessage = error?.response?.data?.message || 
                          error?.response?.data?.error || 
                          error?.message || 
                          'Failed to register doctor. Please try again.';
      
      toast.error(errorMessage);
    },
  });

  // Update doctor mutation
  const updateDoctorMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: DoctorFormData }) => updateDoctor(id, data),
    onSuccess: (response) => {
      console.log('Doctor update response:', response);
      
    
      toast.success(response?.message || 'Doctor updated successfully!');

     
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      queryClient.invalidateQueries({ queryKey: ['doctor', doctor?.id] });

      setTimeout(() => {
        onSave(response?.data || response);
      }, 1500);
    },
    onError: (error: any) => {
      console.error('Error updating doctor:', error?.response?.data?.message);

      const errorMessage = error?.response?.data?.message || 
                          error?.response?.data?.error || 
                          error?.message || 
                          'Failed to update doctor. Please try again.';
      
      toast.error(errorMessage);
    },
  });

  const onSubmit = (data: DoctorFormData) => {
    if (!hospitalCode) {
      toast.error('No hospital selected. Please select a hospital first.');
      return;
    }
    
    const payload = {
      ...data,
      hospitalId: hospitalCode,

      specializations: Array.isArray(data.specializations) ? data.specializations : [data.specializations].filter(Boolean),
    
      degrees: data.degrees.filter(degree => 
        degree.degreeName.trim() !== '' || 
        degree.institute.trim() !== '' || 
        degree.licenseCode.trim() !== ''
      )
    };
    
    console.log('Submitting doctor data:', payload);
 
    if (doctor?.id) {
  
      updateDoctorMutation.mutate({ id: doctor.id, data: payload });
    } else {
     
      createDoctorMutation.mutate(payload);
    }
  };

  const handleSpecializationChange = (specializationId: string) => {
    const currentSpecializations = watchedSpecializations || [];
    const isSelected = currentSpecializations.includes(specializationId);
    
    if (isSelected) {
     
      const updated = currentSpecializations.filter(s => s !== specializationId);
      setValue('specializations', updated, { shouldValidate: true });
    } else {
   
      const updated = [...currentSpecializations, specializationId];
      setValue('specializations', updated, { shouldValidate: true });
    }
  };

  const getSpecializationName = (specializationId: string): string => {
    const specialization = specializationData?.data?.content?.find(spec => spec.id === specializationId);
    return specialization?.speciality || specializationId;
  };

  const addDegreeRow = () => {
    const newDegrees = [...degrees, {
      degreeName: '',
      institute: '',
      yearOfPassing: new Date().getFullYear(),
      licenseCode: ''
    }];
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

  const handleDegreeChange = (index: number, field: keyof typeof degrees[0], value: string | number) => {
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
                          Error loading specializations
                        </div>
                      ) : (
                        specializationData?.data?.content?.map((spec: SpecializationData) => (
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
                              <span className="text-sm text-gray-900">{spec.speciality}</span>
                              <div className="text-xs text-gray-500">
                                {spec.departmentDTO.name}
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
                  {departmentData?.data?.map((dept: DepartmentData) => (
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
                              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                              zIndex: 9999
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
              disabled={(createDoctorMutation.isPending || updateDoctorMutation.isPending) || !isValid || !watchedSpecializations?.length}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50"
            >
              {(createDoctorMutation.isPending || updateDoctorMutation.isPending) ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>
                {(createDoctorMutation.isPending || updateDoctorMutation.isPending)
                  ? (doctor ? 'Updating...' : 'Creating...') 
                  : (doctor ? 'Update Doctor' : 'Add Doctor')
                }
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
