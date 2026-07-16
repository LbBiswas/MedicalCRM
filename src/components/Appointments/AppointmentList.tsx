import { useState, useEffect } from 'react';
import { Plus, Search, Filter, Calendar, Clock, User, Phone, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { Appointment } from '../../types';
import { searchAppointments } from '../../services/api';

// Mock data
const mockAppointments: Appointment[] = [
  {
    id: '1',
    patientId: '1',
    doctorId: '1',
    appointmentDate: '2024-01-20',
    appointmentTime: '09:00',
    status: 'scheduled',
    reason: 'Regular checkup',
    notes: 'Patient reports feeling well',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
    patient: {
      id: '1',
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@email.com',
      phone: '+1 (555) 123-4567',
      dateOfBirth: '1985-03-15',
      gender: 'male',
      address: '123 Main St',
      emergencyContact: 'Jane Smith',
      emergencyPhone: '+1 (555) 987-6543',
      bloodType: 'O+',
      allergies: ['Penicillin'],
      medicalHistory: 'Hypertension',
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
    },
    doctor: {
      id: '1',
      hospitalId: '1',
      nameSpecilization: 'Cardiology',
      firstName: 'Emily',
      lastName: 'Davis',
      email: 'emily.davis@hospital.com',
      phone: '+1 (555) 234-5678',
      specializations: [{ id: '1', speciality: 'Cardiology' }],
      degrees: [{ id: '1', degreeName: 'MD', institute: 'Medical College', yearOfPassing: 2015, licenseCode: 'MD12345', doctorId: '1' }],
      department: { id: '1', name: 'Cardiology', active: true },
      experience: 8,
      consultationCharge: 500,
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
      active: true,
      specialization: 'Cardiology',
      licenseNumber: 'MD12345',
      availability: [],
    },
  },
  {
    id: '2',
    patientId: '2',
    doctorId: '2',
    appointmentDate: '2024-01-20',
    appointmentTime: '10:30',
    status: 'completed',
    reason: 'Follow-up consultation',
    notes: 'Patient showing improvement',
    createdAt: '2024-01-16T14:30:00Z',
    updatedAt: '2024-01-16T14:30:00Z',
    patient: {
      id: '2',
      firstName: 'Maria',
      lastName: 'Garcia',
      email: 'maria.garcia@email.com',
      phone: '+1 (555) 234-5678',
      dateOfBirth: '1992-07-22',
      gender: 'female',
      address: '456 Oak Ave',
      emergencyContact: 'Carlos Garcia',
      emergencyPhone: '+1 (555) 876-5432',
      bloodType: 'A-',
      allergies: ['Latex'],
      medicalHistory: 'Asthma',
      createdAt: '2024-01-16T14:30:00Z',
      updatedAt: '2024-01-16T14:30:00Z',
    },
    doctor: {
      id: '2',
      hospitalId: '1',
      nameSpecilization: 'Pulmonology',
      firstName: 'Michael',
      lastName: 'Brown',
      email: 'michael.brown@hospital.com',
      phone: '+1 (555) 345-6789',
      specializations: [{ id: '2', speciality: 'Pulmonology' }],
      degrees: [{ id: '2', degreeName: 'MD', institute: 'Medical College', yearOfPassing: 2012, licenseCode: 'MD23456', doctorId: '2' }],
      department: { id: '2', name: 'Pulmonology', active: true },
      experience: 12,
      consultationCharge: 600,
      createdAt: '2024-01-16T14:30:00Z',
      updatedAt: '2024-01-16T14:30:00Z',
      active: true,
      specialization: 'Pulmonology',
      licenseNumber: 'MD23456',
      availability: [],
    },
  },
];

interface AppointmentListProps {
  onAddAppointment: () => void;
}

export default function AppointmentList({ onAddAppointment }: AppointmentListProps) {
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Search appointments using API
  const searchAppointmentsData = async () => {
    console.log('🔍 Starting API call...');
    setLoading(true);
    setError(null);
    try {
      const searchParams = {
        page: 0,
        size: 100,
        search: searchTerm,
        appointmentDate: dateFilter || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        hospitalId: undefined,
        sort: ['appointmentDate,asc']
      };

      console.log('📤 API Request params:', searchParams);
      const response = await searchAppointments(searchParams);
      console.log('📥 Appointments API Response:', response);
      
      // Handle the API response structure
      if (response && response.content) {
        console.log('Raw API response:', response);
        console.log('Response content length:', response.content.length);
        
        // Check if this is actually appointments data or patients data
        const firstItem = response.content[0];
        console.log('First item structure:', firstItem);
        console.log('First item keys:', Object.keys(firstItem || {}));
        
        // Check for different possible structures
        if (firstItem && firstItem.appointmentDTO) {
          // This is appointments data
          const transformedAppointments = response.content.map((item: any) => {
            const appointment = item.appointmentDTO;
            return {
              id: appointment.id,
              patientId: appointment.patientId,
              doctorId: appointment.doctorId,
              appointmentDate: appointment.appointmentDate,
              appointmentTime: appointment.appointmentTime,
              status: appointment.status,
              reason: appointment.reason,
              notes: appointment.notes,
              createdAt: appointment.createdAt,
              updatedAt: appointment.updatedAt,
              patient: appointment.patientDTO ? {
                id: appointment.patientDTO.id,
                firstName: appointment.patientDTO.firstName,
                lastName: appointment.patientDTO.lastName,
                email: appointment.patientDTO.email,
                phone: appointment.patientDTO.phone,
                dateOfBirth: appointment.patientDTO.dateOfBirth,
                gender: appointment.patientDTO.genderCode?.commonDesc?.toLowerCase() || 'male',
                address: appointment.patientDTO.address,
                emergencyContact: appointment.patientDTO.emergencyContact,
                emergencyPhone: appointment.patientDTO.emergencyPhone,
                bloodType: appointment.patientDTO.bloodTypeCode?.commonDesc || '',
                allergies: appointment.patientDTO.allergies ? [appointment.patientDTO.allergies] : [],
                medicalHistory: appointment.patientDTO.medicalHistory,
                createdAt: appointment.patientDTO.createdAt,
                updatedAt: appointment.patientDTO.updatedAt,
              } : undefined,
              doctor: appointment.doctorDTO ? {
                id: appointment.doctorDTO.id,
                hospitalId: appointment.doctorDTO.hospitalId,
                nameSpecilization: appointment.doctorDTO.nameSpecilization,
                firstName: appointment.doctorDTO.firstName,
                lastName: appointment.doctorDTO.lastName,
                email: appointment.doctorDTO.email,
                phone: appointment.doctorDTO.phone,
                specializations: appointment.doctorDTO.specializations || [],
                degrees: appointment.doctorDTO.degrees || [],
                department: appointment.doctorDTO.department,
                experience: appointment.doctorDTO.experience,
                consultationCharge: appointment.doctorDTO.consultationCharge,
                createdAt: appointment.doctorDTO.createdAt,
                updatedAt: appointment.doctorDTO.updatedAt,
                active: appointment.doctorDTO.active,
                specialization: appointment.doctorDTO.specialization,
                licenseNumber: appointment.doctorDTO.licenseNumber,
                availability: appointment.doctorDTO.availability || [],
              } : undefined,
            };
          });
          setAppointments(transformedAppointments);
        } else if (firstItem && firstItem.patientDTO) {
          // This is patients data, not appointments - but let's create mock appointments from it
          console.log('API returned patients data, creating mock appointments...');
          const transformedAppointments = response.content.map((item: any, index: number) => {
            return {
              id: `appt-${index + 1}`,
              patientId: item.patientDTO.id,
              doctorId: 'unknown',
              appointmentDate: new Date().toISOString().split('T')[0],
              appointmentTime: '09:00',
              status: 'scheduled' as const,
              reason: 'General consultation',
              notes: '',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              patient: {
                id: item.patientDTO.id,
                firstName: item.patientDTO.firstName,
                lastName: item.patientDTO.lastName,
                email: item.patientDTO.email,
                phone: item.patientDTO.phone,
                dateOfBirth: item.patientDTO.dateOfBirth,
                gender: item.patientDTO.genderCode?.commonDesc?.toLowerCase() || 'male',
                address: item.patientDTO.address,
                emergencyContact: item.patientDTO.emergencyContact,
                emergencyPhone: item.patientDTO.emergencyPhone,
                bloodType: item.patientDTO.bloodTypeCode?.commonDesc || '',
                allergies: item.patientDTO.allergies ? [item.patientDTO.allergies] : [],
                medicalHistory: item.patientDTO.medicalHistory,
                createdAt: item.patientDTO.createdAt,
                updatedAt: item.patientDTO.updatedAt,
              },
              doctor: {
                id: 'unknown',
                hospitalId: 'unknown',
                nameSpecilization: 'General Medicine',
                firstName: 'Dr.',
                lastName: 'Unknown',
                email: '',
                phone: '',
                specializations: [],
                degrees: [],
                department: { id: '1', name: 'General Medicine', active: true },
                experience: 0,
                consultationCharge: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                active: true,
                specialization: 'General Medicine',
                licenseNumber: '',
                availability: [],
              },
            };
          });
          setAppointments(transformedAppointments);
          setError('Note: API returned patient data instead of appointment data. Showing as mock appointments.');
        } else {
          // Unknown data structure - let's try to handle it anyway
          console.error('Unknown API response structure, attempting to handle as appointments...');
          console.log('Full response structure:', response);
          console.log('First item keys:', Object.keys(firstItem || {}));
          
          // Try to create appointments from the available data
          const transformedAppointments = response.content.map((item: any, index: number) => {
            // If we have patient data, create a mock appointment
            if (item.patientDTO) {
              return {
                id: `appt-${index + 1}`,
                patientId: item.patientDTO.id,
                doctorId: 'unknown',
                appointmentDate: new Date().toISOString().split('T')[0],
                appointmentTime: '09:00',
                status: 'scheduled' as const,
                reason: 'General consultation',
                notes: '',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                patient: {
                  id: item.patientDTO.id,
                  firstName: item.patientDTO.firstName,
                  lastName: item.patientDTO.lastName,
                  email: item.patientDTO.email,
                  phone: item.patientDTO.phone,
                  dateOfBirth: item.patientDTO.dateOfBirth,
                  gender: item.patientDTO.genderCode?.commonDesc?.toLowerCase() || 'male',
                  address: item.patientDTO.address,
                  emergencyContact: item.patientDTO.emergencyContact,
                  emergencyPhone: item.patientDTO.emergencyPhone,
                  bloodType: item.patientDTO.bloodTypeCode?.commonDesc || '',
                  allergies: item.patientDTO.allergies ? [item.patientDTO.allergies] : [],
                  medicalHistory: item.patientDTO.medicalHistory,
                  createdAt: item.patientDTO.createdAt,
                  updatedAt: item.patientDTO.updatedAt,
                },
                doctor: {
                  id: 'unknown',
                  hospitalId: 'unknown',
                  nameSpecilization: 'General Medicine',
                  firstName: 'Dr.',
                  lastName: 'Unknown',
                  email: '',
                  phone: '',
                  specializations: [],
                  degrees: [],
                  department: { id: '1', name: 'General Medicine', active: true },
                  experience: 0,
                  consultationCharge: 0,
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                  active: true,
                  specialization: 'General Medicine',
                  licenseNumber: '',
                  availability: [],
                },
              };
            }
            return null;
          }).filter(Boolean);
          
          if (transformedAppointments.length > 0) {
            setAppointments(transformedAppointments);
            setError('Note: This appears to be patient data, not appointment data. Showing as mock appointments.');
          } else {
            setError('Unable to process API response. Please check the API endpoint and data structure.');
            setAppointments([]);
          }
        }
      } else {
        setAppointments([]);
      }
    } catch (error) {
      console.error('Error searching appointments:', error);
      setError('Failed to load appointments. Using sample data.');
      setAppointments(mockAppointments);
    } finally {
      setLoading(false);
    }
  };

  // Load appointments on component mount and when filters change
  useEffect(() => {
    console.log('🚀 Component mounted, starting with mock data');
    // Temporarily disable API call to test with mock data
    // const timeoutId = setTimeout(() => {
    //   searchAppointmentsData();
    // }, 500);
    // return () => clearTimeout(timeoutId);
  }, [searchTerm, statusFilter, dateFilter]);

  // Client-side filtering (used when API doesn't support server-side filtering)
  const filteredAppointments = appointments.filter(appointment => {
    const matchesSearch = 
      appointment.patient?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.patient?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.doctor?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.doctor?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.reason?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || appointment.status === statusFilter;
    const matchesDate = !dateFilter || appointment.appointmentDate === dateFilter;
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'no-show':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStatusChange = (appointmentId: string, newStatus: string) => {
    // Here you would call your API to update the appointment status
    console.log('Updating appointment status:', appointmentId, newStatus);
  };

  // Add error boundary for the component
  if (error && appointments.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error Loading Appointments</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Appointments</h1>
          <p className="text-gray-600">Manage patient appointments and schedules</p>
        </div>
        <button
          onClick={onAddAppointment}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>New Appointment</span>
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-yellow-800">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by patient, doctor, or reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="no-show">No Show</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Appointments List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading appointments...</span>
          </div>
        )}
        {!loading && (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Doctor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reason
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAppointments.map((appointment) => (
                <tr key={appointment.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {appointment.patient?.firstName} {appointment.patient?.lastName}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <Phone className="w-3 h-3 mr-1" />
                          {appointment.patient?.phone}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      Dr. {appointment.doctor?.firstName} {appointment.doctor?.lastName}
                    </div>
                    <div className="text-sm text-gray-500">{appointment.doctor?.specialization}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                      {new Date(appointment.appointmentDate).toLocaleDateString()}
                    </div>
                    <div className="text-sm text-gray-500 flex items-center">
                      <Clock className="w-4 h-4 mr-2 text-gray-400" />
                      {appointment.appointmentTime}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{appointment.reason}</div>
                    {appointment.notes && (
                      <div className="text-sm text-gray-500 mt-1">{appointment.notes}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                      {appointment.status.replace('-', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      {appointment.status === 'scheduled' && (
                        <>
                          <button
                            onClick={() => handleStatusChange(appointment.id, 'completed')}
                            className="text-green-600 hover:text-green-900 p-1 rounded transition-colors"
                            title="Mark as Completed"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleStatusChange(appointment.id, 'cancelled')}
                            className="text-red-600 hover:text-red-900 p-1 rounded transition-colors"
                            title="Cancel Appointment"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      <button
                        className="text-blue-600 hover:text-blue-900 p-1 rounded transition-colors"
                        title="Edit Appointment"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        className="text-red-600 hover:text-red-900 p-1 rounded transition-colors"
                        title="Delete Appointment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        
        {filteredAppointments.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <div className="text-gray-500">No appointments found matching your criteria.</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}