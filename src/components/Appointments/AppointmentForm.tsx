import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  X,
  Save,
  Calendar,
  Clock,
  User,
  Stethoscope,
  Loader2,
  Building2,
  ClipboardList,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Appointment } from '../../types';
import {
  createAppointment,
  updateAppointment,
  getAppointment,
  getDoctors,
  getPatients,
  getHospital,
  getDepartments,
} from '../../services/api';
import { getCurrentHospitalId } from '../../utils/hospitalManager';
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
  departmentId: string;
  appointmentDate: string;
  appointmentTime: string;
  appointmentStatusCode: string;
  visitType: string;
  chiefComplaint: string;
  priority: string;
  referralSource: string;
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
  departmentId?: string;
}

interface DepartmentOption {
  id: string;
  name: string;
  code?: string;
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

const appointmentTimeOptions = Array.from({ length: 96 }, (_, index) => {
  const hours = Math.floor(index / 4);
  const minutes = (index % 4) * 15;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
});

const normalizeAppointmentTime = (appointmentTime?: string) => {
  if (!appointmentTime) return '';
  const match = appointmentTime.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return '';

  return `${match[1].padStart(2, '0')}:${match[2]}`;
};

const formatDoctorFee = (fee?: number) => {
  if (fee === undefined || fee === null) return 'Fee not configured';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(fee);
};

export default function AppointmentForm({
  appointment,
  onSave,
  onCancel,
  viewMode = false,
}: AppointmentFormProps) {
  const [hospitalId, setHospitalId] = useState(() => getCurrentHospitalId() || '');
  const [hospitalName, setHospitalName] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<AppointmentFormData>({
    defaultValues: {
      patientId: '',
      doctorId: '',
      departmentId: '',
      appointmentDate: '',
      appointmentTime: '',
      appointmentStatusCode: 'draft',
      visitType: 'OPD',
      chiefComplaint: '',
      priority: 'Routine',
      referralSource: '',
      notes: '',
      hospitalId,
    },
  });

  const queryClient = useQueryClient();
  const selectedDepartmentId = watch('departmentId');
  const selectedDoctorId = watch('doctorId');
  const lastDepartmentIdRef = useRef('');

  const createAppointmentMutation = useMutation({
    mutationFn: createAppointment,
    onSuccess: (response) => {
      toast.success('Appointment created successfully');
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      onSave(response as Partial<Appointment>);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create appointment');
    },
  });

  const updateAppointmentMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateAppointment(id, data),
    onSuccess: (response) => {
      toast.success('Appointment updated successfully');
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      onSave(response as Partial<Appointment>);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update appointment');
    },
  });

  const [patientSearch, setPatientSearch] = useState('');
  const [doctorSearch, setDoctorSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<PatientSearchResult | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorSearchResult | null>(null);
  const [patientResults, setPatientResults] = useState<PatientSearchResult[]>([]);
  const [doctorResults, setDoctorResults] = useState<DoctorSearchResult[]>([]);
  const [departmentOptions, setDepartmentOptions] = useState<DepartmentOption[]>([]);
  const [searchingPatients, setSearchingPatients] = useState(false);
  const [searchingDoctors, setSearchingDoctors] = useState(false);
  const selectedDoctorOption = useMemo(
    () => doctorResults.find((doctor) => doctor.id === selectedDoctorId) || null,
    [doctorResults, selectedDoctorId]
  );

  useEffect(() => {
    const handleHospitalChange = (event: CustomEvent) => {
      const newHospitalCode = event.detail?.hospitalCode;
      const newHospitalName = event.detail?.hospitalName;
      if (newHospitalCode && newHospitalCode !== hospitalId) {
        setHospitalId(newHospitalCode);
        setHospitalName(newHospitalName || newHospitalCode);
        setValue('hospitalId', newHospitalCode);
      }
    };

    window.addEventListener('hospitalChange', handleHospitalChange as EventListener);
    return () =>
      window.removeEventListener('hospitalChange', handleHospitalChange as EventListener);
  }, [hospitalId, setValue]);

  useEffect(() => {
    const loadHospitalName = async () => {
      if (hospitalId && !hospitalName) {
        try {
          const response = await getHospital();
          if (Array.isArray(response)) {
            const hospitals = response;
            const currentHospital = hospitals.find((h: any) => h.hospitalId === hospitalId);
            if (currentHospital) {
              setHospitalName(currentHospital.hospitalName || hospitalId);
            } else {
              setHospitalName(hospitalId);
            }
          }
        } catch (error) {
          setHospitalName(hospitalId);
        }
      }
    };

    loadHospitalName();
  }, [hospitalId, hospitalName]);

  const loadAppointmentDetails = useCallback(async () => {
    if (!appointment?.id) return;

    try {
      const response = await getAppointment(appointment.id);
      if (response) {
        const data = response as any;
        const patient = data.patientDTO || data.patient;
        const formValues = {
          patientId: data.patientId || '',
          doctorId: data.doctorId || '',
          departmentId: data.departmentId || data.departmentDTO?.id || '',
          appointmentDate: data.appointmentDate || '',
          appointmentTime: normalizeAppointmentTime(data.appointmentTime),
          appointmentStatusCode: data.status || 'draft',
          visitType: data.visitType || 'OPD',
          chiefComplaint: data.chiefComplaint || data.reason || '',
          priority: data.priority || 'Routine',
          referralSource: data.referralSource || '',
          notes: data.notes || '',
          hospitalId: data.hospitalId || hospitalId,
        };

        reset(formValues);

        if (patient) {
          setSelectedPatient({
            id: patient.id,
            firstName: patient.firstName,
            lastName: patient.lastName,
            fullName: patient.fullName || `${patient.firstName} ${patient.lastName}`,
            email: patient.email || '',
            phone: patient.phone || '',
            dateOfBirth: patient.dateOfBirth || '',
            gender: patient.genderCode?.commonDesc || patient.gender || '',
          });
        }
      }
    } catch (error) {
      toast.error('Failed to load appointment details');
    }
  }, [appointment?.id, hospitalId, reset]);

  useEffect(() => {
    if (appointment?.id) {
      loadAppointmentDetails();
    } else if (appointment && !appointment.id) {
      const appointmentData = {
        patientId: appointment.patientId || '',
        doctorId: appointment.doctorId || '',
        departmentId: (appointment as any).departmentId || '',
        appointmentDate: appointment.appointmentDate || '',
        appointmentTime: normalizeAppointmentTime(appointment.appointmentTime),
        appointmentStatusCode: appointment.status || 'draft',
        visitType: (appointment as any).visitType || 'OPD',
        chiefComplaint: (appointment as any).chiefComplaint || appointment.reason || '',
        priority: (appointment as any).priority || 'Routine',
        referralSource: (appointment as any).referralSource || '',
        notes: appointment.notes || '',
        hospitalId,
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
    }
  }, [appointment, reset, hospitalId, loadAppointmentDetails]);

  useEffect(() => {
    if (!hospitalId) return;

    getDepartments({ hospitalId, page: 0, size: 100, sortBy: 'name', sortDirection: 'asc' })
      .then((response: any) => {
        const content = Array.isArray(response?.content)
          ? response.content
          : Array.isArray(response)
            ? response
            : [];
        setDepartmentOptions(
          content.map((department: any) => ({
            id: department.id,
            name: department.name,
            code: department.code || department.deptCode,
          }))
        );
      })
      .catch(() => {
        toast.error('Failed to load departments');
      });
  }, [hospitalId]);

  const searchPatients = useCallback(
    async (query: string) => {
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
          hospitalId,
          sort: ['firstName,asc'],
        });

        if (response?.content) {
          const patients = response.content.map((item: any) => {
            const patient = item.patientDTO || item;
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
          setPatientResults(patients);
        }
      } catch (error) {
        toast.error('Failed to search patients');
      } finally {
        setSearchingPatients(false);
      }
    },
    [hospitalId]
  );

  const loadDoctorsForDepartment = useCallback(
    async (departmentId: string) => {
      if (!departmentId) {
        setDoctorResults([]);
        return;
      }

      try {
        setSearchingDoctors(true);
        const response = await getDoctors({
          page: 0,
          size: 100,
          hospitalId,
          departmentId,
          active: true,
        });

        if (response?.content) {
          const doctors = response.content.map((doctor: any) => {
            return {
              id: doctor.id,
              firstName: doctor.firstName,
              lastName: doctor.lastName,
              nameSpecilization:
                doctor.nameSpecilization ||
                doctor.fullName ||
                `${doctor.firstName} ${doctor.lastName}`.trim(),
              specialization: doctor.specializations?.[0]?.speciality || 'General',
              email: doctor.email,
              phone: doctor.phone,
              experience: doctor.experienceYears || doctor.experience,
              consultationCharge: doctor.consultationCharge,
              department: doctor.departmentDTO?.name || doctor.department?.name,
              departmentId: doctor.departmentDTO?.id || doctor.departmentId,
            };
          });
          setDoctorResults(doctors);
        }
      } catch (error) {
        toast.error('Failed to search doctors');
      } finally {
        setSearchingDoctors(false);
      }
    },
    [hospitalId]
  );

  useEffect(() => {
    const departmentChangedAfterInitialLoad =
      Boolean(lastDepartmentIdRef.current) && lastDepartmentIdRef.current !== selectedDepartmentId;

    if (departmentChangedAfterInitialLoad) {
      setValue('doctorId', '');
      setSelectedDoctor(null);
    }

    lastDepartmentIdRef.current = selectedDepartmentId || '';
    void loadDoctorsForDepartment(selectedDepartmentId);
  }, [selectedDepartmentId, loadDoctorsForDepartment, setValue]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (patientSearch) {
        searchPatients(patientSearch);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [patientSearch, searchPatients]);

  const onSubmit = (data: AppointmentFormData) => {
    const appointmentTime = data.appointmentTime.includes(':00', 5)
      ? data.appointmentTime
      : data.appointmentTime + ':00';

    const appointmentData = {
      patientId: data.patientId,
      doctorId: data.doctorId,
      appointmentDate: data.appointmentDate,
      appointmentTime: appointmentTime,
      departmentId: data.departmentId,
      visitType: data.visitType,
      reason: data.chiefComplaint,
      chiefComplaint: data.chiefComplaint,
      priority: data.priority || undefined,
      referralSource: data.referralSource || undefined,
      notes: data.notes,
    };

    if (appointment?.id) {
      updateAppointmentMutation.mutate({
        id: appointment.id,
        data: {
          ...appointmentData,
          appointmentStatusCode:
            data.appointmentStatusCode === appointment.status
              ? undefined
              : data.appointmentStatusCode,
        },
      });
    } else {
      createAppointmentMutation.mutate({
        ...appointmentData,
        appointmentStatusCode: data.appointmentStatusCode,
        hospitalId: data.hospitalId,
      });
    }
  };

  const handlePatientSelect = (patient: PatientSearchResult) => {
    setSelectedPatient(patient);
    setValue('patientId', patient.id);
    setPatientSearch('');
    setPatientResults([]);
  };

  const handleDoctorSelect = (doctor: DoctorSearchResult) => {
    setSelectedDoctor({
      ...doctor,
      nameSpecilization:
        doctor.nameSpecilization ||
        `${doctor.firstName} ${doctor.lastName}`.trim() ||
        'Selected doctor',
    });
    setValue('doctorId', doctor.id);
    setDoctorSearch('');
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
                {viewMode
                  ? 'View Appointment'
                  : appointment?.id
                    ? 'Edit Appointment'
                    : 'New Appointment'}
              </h2>
              <p className="text-sm text-gray-600">
                {viewMode
                  ? 'View appointment details'
                  : appointment?.id
                    ? 'Update appointment details'
                    : 'Schedule a new appointment'}
              </p>
            </div>
          </div>
          <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
            <User className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-700">Patient</h3>
          </div>

          <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
            <ClipboardList className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-700">Visit</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Visit Type <span className="text-red-500">*</span>
              </label>
              <select
                {...register('visitType', { required: 'Visit type is required' })}
                disabled={viewMode}
                className={`w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              >
                <option value="OPD">OPD</option>
                <option value="FOLLOW_UP">Follow-up</option>
                <option value="CONSULTATION">Consultation</option>
              </select>
              {errors.visitType && (
                <p className="text-red-500 text-sm">{errors.visitType.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Priority</label>
              <select
                {...register('priority')}
                disabled={viewMode}
                className={`w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              >
                <option value="Routine">Routine</option>
                <option value="Urgent">Urgent</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Referral Source</label>
              <input
                type="text"
                {...register('referralSource')}
                placeholder="Walk-in, referral, campaign..."
                disabled={viewMode}
                className={`w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
            <Stethoscope className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-700">
              Patient & Doctor
            </h3>
          </div>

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
                    placeholder={
                      selectedPatient ? selectedPatient.fullName : 'Search for patient...'
                    }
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
              {errors.patientId && (
                <p className="text-red-500 text-sm">{errors.patientId.message}</p>
              )}
            </div>

            {/* Doctor Selection */}
            <div className="hidden">
              <label className="block text-sm font-medium text-gray-700">
                Doctor <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="flex items-center space-x-2">
                  <Stethoscope className="w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder={
                      selectedDoctor ? selectedDoctor.nameSpecilization : 'Search for doctor...'
                    }
                    value={
                      selectedDoctor
                        ? selectedDoctor.nameSpecilization ||
                          `${selectedDoctor.firstName} ${selectedDoctor.lastName}`.trim()
                        : doctorSearch
                    }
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
                        <p className="font-medium text-gray-900">
                          {doctor.nameSpecilization ||
                            `${doctor.firstName} ${doctor.lastName}`.trim()}
                        </p>
                        <p className="text-sm text-gray-600">{doctor.email}</p>
                        <p className="text-sm text-gray-500">{doctor.phone}</p>
                        {doctor.experience && (
                          <p className="text-sm text-gray-500">
                            Experience: {doctor.experience} years
                          </p>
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

          <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
            <Building2 className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-700">
              Department
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Department <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <select
                  {...register('departmentId', { required: 'Department is required' })}
                  disabled={viewMode}
                  className={`w-full pl-10 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                >
                  <option value="">Select department</option>
                  {departmentOptions.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>
              </div>
              {errors.departmentId && (
                <p className="text-red-500 text-sm">{errors.departmentId.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Doctor <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Stethoscope className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <select
                  {...register('doctorId', { required: 'Doctor is required' })}
                  disabled={viewMode || !selectedDepartmentId || searchingDoctors}
                  className={`w-full pl-10 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode || !selectedDepartmentId ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                >
                  <option value="">
                    {!selectedDepartmentId
                      ? 'Select department first'
                      : searchingDoctors
                        ? 'Loading doctors...'
                        : doctorResults.length === 0
                          ? 'No doctors available for selected department'
                          : 'Select doctor'}
                  </option>
                  {doctorResults.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.nameSpecilization || `${doctor.firstName} ${doctor.lastName}`.trim()}
                    </option>
                  ))}
                </select>
              </div>
              {selectedDoctorOption && (
                <div className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-blue-900">Doctor Fee</span>
                    <span className="text-sm font-semibold text-blue-900">
                      {formatDoctorFee(selectedDoctorOption.consultationCharge)}
                    </span>
                  </div>
                </div>
              )}
              {errors.doctorId && <p className="text-red-500 text-sm">{errors.doctorId.message}</p>}
              {selectedDepartmentId && !searchingDoctors && doctorResults.length === 0 && (
                <p className="text-xs text-gray-500">
                  No active doctors are assigned to this department.
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
            <Calendar className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-700">
              Schedule
            </h3>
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
                    },
                  })}
                  min={new Date().toISOString().split('T')[0]}
                  disabled={viewMode}
                  className={`w-full pl-10 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                />
              </div>
              {errors.appointmentDate && (
                <p className="text-red-500 text-sm">{errors.appointmentDate.message}</p>
              )}
            </div>

            {/* Appointment Time */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Appointment Time <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select
                  {...register('appointmentTime', {
                    required: 'Appointment time is required',
                    validate: (value) => {
                      const minutes = Number(value?.split(':')[1]);
                      return Number.isFinite(minutes) && minutes % 15 === 0
                        ? true
                        : 'Appointment time must be in 15-minute intervals';
                    },
                  })}
                  disabled={viewMode}
                  className={`w-full pl-10 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                >
                  <option value="">Select time</option>
                  {appointmentTimeOptions.map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>
              {errors.appointmentTime && (
                <p className="text-red-500 text-sm">{errors.appointmentTime.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Status */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Visit Status <span className="text-red-500">*</span>
              </label>
              <select
                {...register('appointmentStatusCode', {
                  required: 'Appointment status is required',
                })}
                disabled={viewMode}
                className={`w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              >
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
                <option value="no_show">No Show</option>
              </select>
            </div>

            {/* Hospital ID (Read-only) */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Hospital</label>
              <input
                type="text"
                value={hospitalName || hospitalId}
                readOnly
                className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 text-gray-600"
              />
              <input
                type="hidden"
                {...register('hospitalId', { required: 'Hospital ID is required' })}
              />
              {errors.hospitalId && (
                <p className="text-red-500 text-sm">{errors.hospitalId.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
            <ClipboardList className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-700">
              Clinical Notes
            </h3>
          </div>

          {/* Chief Complaint */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Chief Complaint <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register('chiefComplaint', {
                required: 'Chief complaint is required',
                minLength: { value: 3, message: 'Chief complaint must be at least 3 characters' },
              })}
              placeholder="Enter chief complaint..."
              disabled={viewMode}
              className={`w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}`}
            />
            {errors.chiefComplaint && (
              <p className="text-red-500 text-sm">{errors.chiefComplaint.message}</p>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Notes</label>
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
                disabled={
                  createAppointmentMutation.isPending || updateAppointmentMutation.isPending
                }
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {createAppointmentMutation.isPending || updateAppointmentMutation.isPending ? (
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
