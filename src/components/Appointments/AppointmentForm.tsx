import { useState, useEffect, useCallback } from 'react';
import { X, Save, Calendar, Clock, User, Stethoscope, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Appointment } from '../../types';
import { createAppointment, updateAppointment, getAppointment, getDoctors, getPatients, getHospital } from '../../services/api';
import { toast } from 'react-toastify';

interface AppointmentFormProps {
  appointment?: Appointment;
  onSave: (appointment: Partial<Appointment>) => void;
  onCancel: () => void;
  viewMode?: boolean; 
}

interface AppointmentFormData {
  patientId: string;
  doctorId: string;
  appointmentDate: string;
  appointmentTime: string;
  appointmentStatusCode: string;
  reason: string;
  notes: string;
  hospitalId: string;
}


interface DoctorSearchResult {
  id: string;
  firstName: string;
  lastName: string;
  nameSpecilization: string;
  specialization?: string;
  email: string;
  phone: string;
  experience?: number;
  consultationCharge?: number;
  department?: string;
}

interface PatientSearchResult {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
}

export default function AppointmentForm({ appointment, onSave, onCancel, viewMode = false }: AppointmentFormProps) {

  const [hospitalCode, setHospitalCode] = useState(() => sessionStorage.getItem('selectedHospitalId') || '');
  const [hospitalName, setHospitalName] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue
  } = useForm<AppointmentFormData>({
    defaultValues: {
      patientId: '',
      doctorId: '',
      appointmentDate: '',
      appointmentTime: '',
      appointmentStatusCode: 'pending',
      reason: '',
      notes: '',
      hospitalId: hospitalCode,
    }
  });

  const queryClient = useQueryClient();

  const createAppointmentMutation = useMutation({
    mutationFn: createAppointment,
    onSuccess: (response) => {
      toast.success('Appointment created successfully');
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      onSave(response.data);
    },
    onError: (error: any) => {
      console.error('Error creating appointment:', error);
      toast.error(error.response?.data?.message || 'Failed to create appointment');
    }
  });

  const updateAppointmentMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateAppointment(id, data),
    onSuccess: (response) => {
      toast.success('Appointment updated successfully');
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      onSave(response.data);
    },
    onError: (error: any) => {
      console.error('Error updating appointment:', error);
      toast.error(error.response?.data?.message || 'Failed to update appointment');
    }
  });

  const [patientSearch, setPatientSearch] = useState('');
  const [doctorSearch, setDoctorSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<PatientSearchResult | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorSearchResult | null>(null);
  const [patientResults, setPatientResults] = useState<PatientSearchResult[]>([]);
  const [doctorResults, setDoctorResults] = useState<DoctorSearchResult[]>([]);
  const [searchingPatients, setSearchingPatients] = useState(false);
  const [searchingDoctors, setSearchingDoctors] = useState(false);

  useEffect(() => {
    const handleHospitalChange = (event: CustomEvent) => {
      const newHospitalCode = event.detail?.hospitalCode;
      const newHospitalName = event.detail?.hospitalName;
      if (newHospitalCode && newHospitalCode !== hospitalCode) {
        setHospitalCode(newHospitalCode);
        setHospitalName(newHospitalName || newHospitalCode);
        setValue('hospitalId', newHospitalCode);
      }
    };

    window.addEventListener('hospitalChange', handleHospitalChange as EventListener);
    return () => window.removeEventListener('hospitalChange', handleHospitalChange as EventListener);
  }, [hospitalCode, setValue]);

  useEffect(() => {
    const loadHospitalName = async () => {
      if (hospitalCode && !hospitalName) {
        try {
          const response = await getHospital();
          if (response?.data) {
            const hospitals = response.data;
            const currentHospital = hospitals.find((h: any) => h.hospitalId === hospitalCode);
            if (currentHospital) {
              setHospitalName(currentHospital.hospitalName || hospitalCode);
            } else {
              setHospitalName(hospitalCode);
            }
          }
        } catch (error) {
          console.error('Error loading hospital name:', error);
          setHospitalName(hospitalCode);
        }
      }
    };

    loadHospitalName();
  }, [hospitalCode, hospitalName]);

  useEffect(() => {
    if (appointment?.id) {
      loadAppointmentDetails();
    } else if (appointment && !appointment.id) {
    
      const appointmentData = {
        patientId: appointment.patientId || '',
        doctorId: appointment.doctorId || '',
        appointmentDate: appointment.appointmentDate || '',
        appointmentTime: appointment.appointmentTime || '',
        appointmentStatusCode: appointment.status || 'pending',
        reason: appointment.reason || '',
        notes: appointment.notes || '',
        hospitalId: hospitalCode,
      };
      
      reset(appointmentData);

      if (appointment.patient) {
        setSelectedPatient({
          id: appointment.patient.id,
          firstName: appointment.patient.firstName,
          lastName: appointment.patient.lastName,
          fullName: `${appointment.patient.firstName} ${appointment.patient.lastName}`,
          email: appointment.patient.email,
          phone: appointment.patient.phone,
          dateOfBirth: appointment.patient.dateOfBirth,
          gender: appointment.patient.gender,
        });
      }

      if (appointment.doctor) {
        setSelectedDoctor({
          id: appointment.doctor.id,
          firstName: appointment.doctor.firstName,
          lastName: appointment.doctor.lastName,
          nameSpecilization: appointment.doctor.nameSpecilization,
          specialization: appointment.doctor.specialization,
          email: appointment.doctor.email,
          phone: appointment.doctor.phone,
          experience: appointment.doctor.experience,
          consultationCharge: appointment.doctor.consultationCharge,
          department: appointment.doctor.department?.name || '',
        });
      }
    }
  }, [appointment, reset, hospitalCode]);

  const loadAppointmentDetails = async () => {
    if (!appointment?.id) return;
    
    try {
      const response = await getAppointment(appointment.id);
      if (response?.data) {
        const data = response.data;
        const formValues = {
          patientId: data.patientId || '',
          doctorId: data.doctorId || '',
          appointmentDate: data.appointmentDate || '',
          appointmentTime: data.appointmentTime || '',
          appointmentStatusCode: data.status || 'pending',
          reason: data.reason || '',
          notes: data.notes || '',
          hospitalId: data.hospitalId || hospitalCode,
        };
        
        reset(formValues);
        
    
        if (data.patient) {
          setSelectedPatient({
            id: data.patient.id,
            firstName: data.patient.firstName,
            lastName: data.patient.lastName,
            fullName: `${data.patient.firstName} ${data.patient.lastName}`,
            email: data.patient.email,
            phone: data.patient.phone,
            dateOfBirth: data.patient.dateOfBirth,
            gender: data.patient.gender,
          });
        }
        
        if (data.doctor) {
          setSelectedDoctor({
            id: data.doctor.id,
            firstName: data.doctor.firstName,
            lastName: data.doctor.lastName,
            nameSpecilization: data.doctor.nameSpecilization,
            specialization: data.doctor.specialization,
            email: data.doctor.email,
            phone: data.doctor.phone,
          });
        }
      }
    } catch (error) {
      console.error('Error loading appointment details:', error);
      toast.error('Failed to load appointment details');
    }
  };


  const searchPatients = useCallback(async (query: string) => {
    if (!query.trim() || query.length < 2) {
      setPatientResults([]);
      return;
    }

    try {
      setSearchingPatients(true);
      const response = await getPatients({
        page: 0,
        size: 10,
        search: query,
        hospitalId: hospitalCode,
        sort: ['firstName,asc']
      });

      if (response?.content) {
        console.log('Patient search response:', response);
        const patients = response.content.map((item: any) => {
          const patient = item.patientDTO || item;
          console.log('Processing patient:', patient);
          return {
            id: patient.id,
            firstName: patient.firstName,
            lastName: patient.lastName,
            fullName: `${patient.firstName} ${patient.lastName}`,
            email: patient.email,
            phone: patient.phone,
            dateOfBirth: patient.dateOfBirth,
            gender: patient.genderCode?.commonDesc || 'Unknown',
          };
        });
        console.log('Processed patients:', patients);
        setPatientResults(patients);
      }
    } catch (error) {
      console.error('Error searching patients:', error);
      toast.error('Failed to search patients');
    } finally {
      setSearchingPatients(false);
    }
  }, [hospitalCode]);


  const searchDoctors = useCallback(async (query: string) => {
    if (!query.trim() || query.length < 2) {
      setDoctorResults([]);
      return;
    }

    try {
      setSearchingDoctors(true);
      const response = await getDoctors({
        page: 0,
        size: 10,
        search: query,
        hospitalCode: hospitalCode,
        sort: ['firstName,asc']
      });

      if (response?.content) {
        console.log('Doctor search response:', response);
        const doctors = response.content.map((doctor: any) => {
          console.log('Processing doctor:', doctor);
          return {
            id: doctor.id,
            firstName: doctor.firstName,
            lastName: doctor.lastName,
            nameSpecilization: doctor.nameSpecilization,
            specialization: doctor.specializations?.[0]?.speciality || 'General',
            email: doctor.email,
            phone: doctor.phone,
            experience: doctor.experience,
            consultationCharge: doctor.consultationCharge,
            department: doctor.department?.name,
          };
        });
        console.log('Processed doctors:', doctors);
        setDoctorResults(doctors);
      }
    } catch (error) {
      console.error('Error searching doctors:', error);
      toast.error('Failed to search doctors');
    } finally {
      setSearchingDoctors(false);
    }
  }, [hospitalCode]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (patientSearch) {
        searchPatients(patientSearch);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [patientSearch, searchPatients]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (doctorSearch) {
        searchDoctors(doctorSearch);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [doctorSearch, searchDoctors]);

  const onSubmit = (data: AppointmentFormData) => {
    console.log('Form submission data:', {
      data,
      selectedPatient,
      selectedDoctor,
      appointment,
      viewMode
    });

    const appointmentTime = data.appointmentTime.includes(':00', 5) 
      ? data.appointmentTime 
      : data.appointmentTime + ':00';

    const appointmentData = {
      patientId: data.patientId,
      doctorId: data.doctorId,
      appointmentDate: data.appointmentDate,
      appointmentTime: appointmentTime,
      appointmentStatusCode: data.appointmentStatusCode,
      reason: data.reason,
      notes: data.notes,
      hospitalId: data.hospitalId
    };

    console.log('Sending appointment data to API:', appointmentData);

    if (appointment?.id) {
      updateAppointmentMutation.mutate({ id: appointment.id, data: appointmentData });
    } else {
      createAppointmentMutation.mutate(appointmentData);
    }
  };

  const handlePatientSelect = (patient: PatientSearchResult) => {
    setSelectedPatient(patient);
    setValue('patientId', patient.id);
    setPatientSearch('');
    setPatientResults([]);
  };

  const handleDoctorSelect = (doctor: DoctorSearchResult) => {
    setSelectedDoctor(doctor);
    setValue('doctorId', doctor.id);
    setDoctorSearch('');
    setDoctorResults([]);
  };

  const clearPatient = () => {
    setSelectedPatient(null);
    setValue('patientId', '');
    setPatientSearch('');
    setPatientResults([]);
  };

  const clearDoctor = () => {
    setSelectedDoctor(null);
    setValue('doctorId', '');
    setDoctorSearch('');
    setDoctorResults([]);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {viewMode ? 'View Appointment' : appointment?.id ? 'Edit Appointment' : 'New Appointment'}
              </h2>
              <p className="text-sm text-gray-600">
                {viewMode ? 'View appointment details' : appointment?.id ? 'Update appointment details' : 'Schedule a new appointment'}
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Patient Selection */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Patient <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder={selectedPatient ? selectedPatient.fullName : "Search for patient..."}
                    value={selectedPatient ? selectedPatient.fullName : patientSearch}
                    onChange={(e) => {
                      if (selectedPatient) {
                        setSelectedPatient(null);
                        setValue('patientId', '');
                      }
                      setPatientSearch(e.target.value);
                    }}
                    disabled={viewMode}
                    className={`flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                  />
                  {searchingPatients && <Loader2 className="w-4 h-4 animate-spin text-blue-500" />}
                  {selectedPatient && (
                    <button
                      type="button"
                      onClick={clearPatient}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {!selectedPatient && patientResults.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {patientResults.map((patient) => (
                      <button
                        key={patient.id}
                        type="button"
                        onClick={() => handlePatientSelect(patient)}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                      >
                        <p className="font-medium text-gray-900">{patient.fullName}</p>
                        <p className="text-sm text-gray-600">{patient.email}</p>
                        <p className="text-sm text-gray-500">{patient.phone}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {errors.patientId && <p className="text-red-500 text-sm">{errors.patientId.message}</p>}
            </div>

            {/* Doctor Selection */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Doctor <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="flex items-center space-x-2">
                  <Stethoscope className="w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder={selectedDoctor ? selectedDoctor.nameSpecilization : "Search for doctor..."}
                    value={selectedDoctor ? selectedDoctor.nameSpecilization : doctorSearch}
                    onChange={(e) => {
                      if (selectedDoctor) {
                        setSelectedDoctor(null);
                        setValue('doctorId', '');
                      }
                      setDoctorSearch(e.target.value);
                    }}
                    disabled={viewMode}
                    className={`flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                  />
                  {searchingDoctors && <Loader2 className="w-4 h-4 animate-spin text-blue-500" />}
                  {selectedDoctor && (
                    <button
                      type="button"
                      onClick={clearDoctor}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {!selectedDoctor && doctorResults.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {doctorResults.map((doctor) => (
                      <button
                        key={doctor.id}
                        type="button"
                        onClick={() => handleDoctorSelect(doctor)}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                      >
                        <p className="font-medium text-gray-900">{doctor.nameSpecilization}</p>
                        <p className="text-sm text-gray-600">{doctor.email}</p>
                        <p className="text-sm text-gray-500">{doctor.phone}</p>
                        {doctor.experience && (
                          <p className="text-sm text-gray-500">Experience: {doctor.experience} years</p>
                        )}
                        {doctor.consultationCharge && (
                          <p className="text-sm text-gray-500">Fee: ₹{doctor.consultationCharge}</p>
                        )}
                        {doctor.department && (
                          <p className="text-sm text-gray-500">Department: {doctor.department}</p>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {errors.doctorId && <p className="text-red-500 text-sm">{errors.doctorId.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Appointment Date */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Appointment Date <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  {...register('appointmentDate', { 
                    required: 'Appointment date is required',
                    validate: (value) => {
                      if (!appointment?.id) {
                        const appointmentDate = new Date(value);
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        if (appointmentDate < today) {
                          return 'Appointment date cannot be in the past';
                        }
                      }
                      return true;
                    }
                  })}
                  min={new Date().toISOString().split('T')[0]}
                  disabled={viewMode}
                  className={`w-full pl-10 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                />
              </div>
              {errors.appointmentDate && <p className="text-red-500 text-sm">{errors.appointmentDate.message}</p>}
            </div>

            {/* Appointment Time */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Appointment Time <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="time"
                  {...register('appointmentTime', { required: 'Appointment time is required' })}
                  disabled={viewMode}
                  className={`w-full pl-10 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                />
              </div>
              {errors.appointmentTime && <p className="text-red-500 text-sm">{errors.appointmentTime.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Status */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Status
              </label>
              <select
                {...register('appointmentStatusCode', { required: 'Appointment status is required' })}
                disabled={viewMode}
                className={`w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              >
                <option value="pending">Pending</option>
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="no-show">No Show</option>
              </select>
            </div>

            {/* Hospital ID (Read-only) */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Hospital
              </label>
              <input
                type="text"
                value={hospitalName || hospitalCode}
                readOnly
                className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 text-gray-600"
              />
              <input
                type="hidden"
                {...register('hospitalId', { required: 'Hospital ID is required' })}
              />
              {errors.hospitalId && <p className="text-red-500 text-sm">{errors.hospitalId.message}</p>}
            </div>
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Reason <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register('reason', { 
                required: 'Reason is required',
                minLength: { value: 3, message: 'Reason must be at least 3 characters' }
              })}
              placeholder="Enter appointment reason..."
              disabled={viewMode}
              className={`w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            />
            {errors.reason && <p className="text-red-500 text-sm">{errors.reason.message}</p>}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Notes
            </label>
            <textarea
              {...register('notes')}
              rows={3}
              placeholder="Additional notes..."
              disabled={viewMode}
              className={`w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            />
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              {viewMode ? 'Close' : 'Cancel'}
            </button>
            {!viewMode && (
              <button
                type="submit"
                disabled={createAppointmentMutation.isPending || updateAppointmentMutation.isPending}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {(createAppointmentMutation.isPending || updateAppointmentMutation.isPending) ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>{appointment?.id ? 'Update Appointment' : 'Create Appointment'}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}