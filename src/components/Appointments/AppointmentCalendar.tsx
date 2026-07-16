import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, Clock, User, Search, Calendar } from 'lucide-react';
import { searchAppointments } from '../../services/api';
import { Appointment } from '../../types';

interface CalendarEvent {
  id: string;
  title: string;
  patient: string;
  doctor: string;
  time: string;
  duration: number;
  status: 'scheduled' | 'completed' | 'cancelled';
}

interface AppointmentSearchItem {
  appointmentDTO?: Record<string, unknown>;
  [key: string]: unknown;
}

const mockEvents: CalendarEvent[] = [
  {
    id: '1',
    title: 'General Consultation',
    patient: 'John Smith',
    doctor: 'Dr. Emily Davis',
    time: '09:00',
    duration: 30,
    status: 'scheduled',
  },
  {
    id: '2',
    title: 'Follow-up Visit',
    patient: 'Maria Garcia',
    doctor: 'Dr. Michael Brown',
    time: '10:30',
    duration: 45,
    status: 'scheduled',
  },
  {
    id: '3',
    title: 'Emergency Consultation',
    patient: 'David Wilson',
    doctor: 'Dr. Sarah Johnson',
    time: '11:15',
    duration: 60,
    status: 'completed',
  },
];

export default function AppointmentCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchDate, setSearchDate] = useState('');

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const isToday = (date: Date | null) => {
    if (!date) return false;
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date | null) => {
    if (!date) return false;
    return date.toDateString() === selectedDate.toDateString();
  };

  // Search appointments by date
  const searchAppointmentsByDate = async (date: string) => {
    if (!date) return;
    
    setLoading(true);
    try {
      const searchParams = {
        page: 0,
        size: 100,
        search: '',
        appointmentDate: date,
        status: undefined,
        hospitalId: undefined,
        sort: ['appointmentTime,asc']
      };

      const response = await searchAppointments(searchParams);
      console.log('Calendar API Response:', response);
      
      // Handle the API response structure
      if (response && response.content) {
        const transformedAppointments = response.content.map((item: AppointmentSearchItem) => {
          const appointment = item.appointmentDTO || item;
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
      } else {
        setAppointments([]);
      }
    } catch (error) {
      console.error('Error searching appointments:', error);
      // Fallback to mock data on error
      setAppointments(mockEvents.map(event => ({
        id: event.id,
        patientId: '1',
        doctorId: '1',
        appointmentDate: date,
        appointmentTime: event.time,
        status: event.status,
        reason: event.title,
        notes: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        patient: {
          id: '1',
          firstName: event.patient.split(' ')[0],
          lastName: event.patient.split(' ')[1] || '',
          email: '',
          phone: '',
          dateOfBirth: '',
          gender: 'male',
          address: '',
          emergencyContact: '',
          emergencyPhone: '',
          bloodType: '',
          allergies: [],
          medicalHistory: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        doctor: {
          id: '1',
          firstName: event.doctor.split(' ')[1] || '',
          lastName: event.doctor.split(' ')[2] || '',
          email: '',
          phone: '',
          specialization: '',
          licenseNumber: '',
          department: '',
          experience: 0,
          availability: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      })));
    } finally {
      setLoading(false);
    }
  };

  // Load appointments when selected date changes
  useEffect(() => {
    const dateString = selectedDate.toISOString().split('T')[0];
    searchAppointmentsByDate(dateString);
  }, [selectedDate]);

  // Load appointments when search date changes
  useEffect(() => {
    if (searchDate) {
      searchAppointmentsByDate(searchDate);
    }
  }, [searchDate]);

  const days = getDaysInMonth(currentDate);

  // Get appointments for the selected date
  const selectedDateString = selectedDate.toISOString().split('T')[0];
  const todaysAppointments = appointments.filter(appointment => 
    appointment.appointmentDate === selectedDateString
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Appointments</h1>
          <p className="text-gray-600">Schedule and manage patient appointments</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
          <Plus className="w-5 h-5" />
          <span>New Appointment</span>
        </button>
      </div>

      {/* Date Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Search className="w-5 h-5 text-gray-400" />
            <label className="text-sm font-medium text-gray-700">Search by Date:</label>
          </div>
          <input
            type="date"
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={() => setSearchDate('')}
            className="text-gray-500 hover:text-gray-700 text-sm"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => navigateMonth('prev')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => navigateMonth('next')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {daysOfWeek.map(day => (
              <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((date, index) => (
              <button
                key={index}
                onClick={() => date && setSelectedDate(date)}
                className={`p-2 text-center text-sm rounded-lg transition-colors ${
                  !date
                    ? 'invisible'
                    : isSelected(date)
                    ? 'bg-blue-600 text-white'
                    : isToday(date)
                    ? 'bg-blue-100 text-blue-700 font-medium'
                    : 'hover:bg-gray-100'
                }`}
              >
                {date?.getDate()}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Date's Appointments */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {searchDate ? `Appointments for ${new Date(searchDate).toLocaleDateString()}` : 
             `Appointments for ${selectedDate.toLocaleDateString()}`}
          </h3>
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Loading...</span>
            </div>
          )}
          {!loading && (
            <div className="space-y-3">
              {todaysAppointments.length > 0 ? (
                todaysAppointments.map(appointment => (
                  <div
                    key={appointment.id}
                    className={`p-3 rounded-lg border-l-4 ${
                      appointment.status === 'completed'
                        ? 'border-green-500 bg-green-50'
                        : appointment.status === 'cancelled'
                        ? 'border-red-500 bg-red-50'
                        : 'border-blue-500 bg-blue-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 text-sm">{appointment.reason}</p>
                        <div className="flex items-center text-xs text-gray-600 mt-1">
                          <User className="w-3 h-3 mr-1" />
                          {appointment.patient?.firstName} {appointment.patient?.lastName}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          Dr. {appointment.doctor?.firstName} {appointment.doctor?.lastName}
                        </div>
                        {appointment.notes && (
                          <div className="text-xs text-gray-500 mt-1">{appointment.notes}</div>
                        )}
                      </div>
                      <div className="flex items-center text-xs text-gray-600">
                        <Clock className="w-3 h-3 mr-1" />
                        {appointment.appointmentTime}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <div className="text-gray-500">No appointments found for this date.</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
