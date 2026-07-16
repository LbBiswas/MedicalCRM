import React, { useState, useEffect } from 'react';
import { X, Save, Building2, ChevronDown, Check } from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { Department } from '../../types';
import { createDepartment, updateDepartment, getDoctors } from '../../services/api';
import { getCurrentHospitalCode } from '../../utils/hospitalManager';

interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

interface DoctorOption {
  id: string;
  firstName: string;
  lastName: string;
}

interface DepartmentPayload {
  deptId?: string;
  hospitalId: string;
  name: string;
  description: string;
  location: string;
  phone: string;
  headDoctorId?: string;
}

interface DepartmentFormProps {
  department?: Department;
  onSave: () => void;
  onCancel: () => void;
}

export default function DepartmentForm({ department, onSave, onCancel }: DepartmentFormProps) {
  const [formData, setFormData] = useState({
    deptId: department?.deptId || '',
    hospitalId: department?.hospitalId || '',
    name: department?.name || '',
    description: department?.description || '',
    location: department?.location || '',
    phone: department?.phone || '',
    headDoctorId: department?.headDoctorId || '',
  });

  // State for searchable doctor dropdown
  const [doctorSearchTerm, setDoctorSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [isDoctorDropdownOpen, setIsDoctorDropdownOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorOption | null>(null);


  // Get hospital ID from session storage or context
  useEffect(() => {
    const hospitalId = getCurrentHospitalCode() || 'HOSP1';
    setFormData(prev => ({ ...prev, hospitalId }));
  }, []);

  // Get hospital ID from session storage
  const hospitalId = getCurrentHospitalCode() || 'HOSP1';

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(doctorSearchTerm);
    }, 300); // 300ms debounce

    return () => clearTimeout(timer);
  }, [doctorSearchTerm]);

  // Fetch doctors for head doctor selection with search
  const { data: doctorsData, isLoading: doctorsLoading } = useQuery({
    queryKey: ['doctors', hospitalId, debouncedSearchTerm],
    queryFn: () => getDoctors({ 
      page: 0, 
      size: 100,
      search: debouncedSearchTerm || '',
      specializations: [],
      hospitalCode: hospitalId 
    }),
    enabled: !!hospitalId, // Only fetch when hospitalId is available
  });

  // Create department mutation
  const createDepartmentMutation = useMutation({
    mutationFn: createDepartment,
    onSuccess: () => {
      toast.success('Department created successfully');
      onSave();
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.message || 'Failed to create department');
    },
  });

  // Update department mutation
  const updateDepartmentMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: DepartmentPayload }) => updateDepartment(id, data),
    onSuccess: () => {
      toast.success('Department updated successfully');
      onSave();
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.message || 'Failed to update department');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const departmentData: DepartmentPayload = {
      deptId: formData.deptId || undefined,
      hospitalId: formData.hospitalId,
      name: formData.name,
      description: formData.description,
      location: formData.location,
      phone: formData.phone,
      headDoctorId: formData.headDoctorId || undefined,
    };

    if (department) {
      updateDepartmentMutation.mutate({ id: department.deptId, data: departmentData });
    } else {
      createDepartmentMutation.mutate(departmentData);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const doctors: DoctorOption[] = doctorsData?.content || doctorsData?.data?.content || doctorsData?.data || [];

  // Handle doctor selection
  const handleDoctorSelect = (doctor: DoctorOption) => {
    setSelectedDoctor(doctor);
    setFormData(prev => ({ ...prev, headDoctorId: doctor.id }));
    setDoctorSearchTerm(`${doctor.firstName} ${doctor.lastName}`);
    setIsDoctorDropdownOpen(false);
  };


  // Initialize selected doctor when editing
  useEffect(() => {
    if (department?.headDoctorId && doctors.length > 0) {
      const doctor = doctors.find(d => d.id === department.headDoctorId);
      if (doctor) {
        setSelectedDoctor(doctor);
        setDoctorSearchTerm(`${doctor.firstName} ${doctor.lastName}`);
      }
    }
  }, [department?.headDoctorId, doctors]);


  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.doctor-dropdown-container')) {
        setIsDoctorDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {department ? 'Edit Department' : 'Add New Department'}
              </h2>
              <p className="text-sm text-gray-500">
                {department ? 'Update department information' : 'Enter department details'}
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

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Department Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Cardiology"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="+1 (555) 123-4567"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={3}
              placeholder="Brief description of the department and its services"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Location and Head Doctor */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Location & Management</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location *
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Building A, Floor 3"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Head of Department
                </label>
                <div className="relative doctor-dropdown-container">
                  <input
                    type="text"
                    value={doctorSearchTerm}
                    onChange={(e) => {
                      setDoctorSearchTerm(e.target.value);
                      setIsDoctorDropdownOpen(true);
                    }}
                    onFocus={() => setIsDoctorDropdownOpen(true)}
                    placeholder="Search and select doctor..."
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </div>
                  
                  {/* Searchable Dropdown */}
                  {isDoctorDropdownOpen && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
                      {doctorsLoading ? (
                        <div className="px-3 py-2 text-gray-500">Loading doctors...</div>
                      ) : doctors.length > 0 ? (
                        doctors.map(doctor => (
                          <div
                            key={doctor.id}
                            onClick={() => handleDoctorSelect(doctor)}
                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer flex items-center justify-between"
                          >
                            <div>
                              <div className="font-medium">{doctor.firstName} {doctor.lastName}</div>
                              <div className="text-sm text-gray-500">{doctor.email}</div>
                            </div>
                            {selectedDoctor?.id === doctor.id && (
                              <Check className="w-4 h-4 text-blue-600" />
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="px-3 py-2 text-gray-500">
                          {doctorSearchTerm ? 'No doctors found matching your search' : 'No doctors available'}
                        </div>
                      )}
                    </div>
                  )}
                </div>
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
              disabled={createDepartmentMutation.isPending || updateDepartmentMutation.isPending}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              <span>
                {createDepartmentMutation.isPending || updateDepartmentMutation.isPending 
                  ? 'Saving...' 
                  : department ? 'Update Department' : 'Add Department'
                }
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
