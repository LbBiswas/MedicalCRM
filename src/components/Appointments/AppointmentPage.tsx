import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { List, Calendar, Plus, Search, Filter, X, User, Calendar as CalendarIcon, Clock, Edit, Trash2, Eye } from 'lucide-react';
import { searchAppointments, getAppointmentByYearMonth } from '../../services/api';
import { Appointment } from '../../types';
import AppointmentForm from './AppointmentForm';

interface AppointmentPageProps {
  onAddAppointment: () => void;
}

export default function AppointmentPage({ onAddAppointment }: AppointmentPageProps) {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [hospitalId, setHospitalId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); 
  const [dateFilter, setDateFilter] = useState('');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchTimeout, setSearchTimeout] = useState<number | null>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<{
    loadTime: number;
    recordCount: number;
    lastUpdated: Date;
  } | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [appointmentCounts, setAppointmentCounts] = useState<Record<string, number>>({});
  const [appointmentCountsByStatus, setAppointmentCountsByStatus] = useState<Record<string, Record<string, number>>>({});
  const [loadingCounts, setLoadingCounts] = useState(false);
  const loadedMonthsRef = useRef<Set<string>>(new Set());
  
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [viewingAppointment, setViewingAppointment] = useState<Appointment | null>(null);

  useEffect(() => {
    const storedHospitalId = sessionStorage.getItem('selectedHospitalId') || '';
    setHospitalId(storedHospitalId);
    console.log('🏥 Unified - Hospital ID from session storage:', storedHospitalId);
  }, []);

  useEffect(() => {
    const handleStorageChange = () => {
      const newHospitalId = sessionStorage.getItem('selectedHospitalId') || '';
      if (newHospitalId !== hospitalId) {
        setHospitalId(newHospitalId);
        console.log('🏥 Unified - Hospital changed to:', newHospitalId);
        loadedMonthsRef.current.clear();
        setAppointmentCounts({});
        setAppointmentCountsByStatus({});
        loadAppointments();
      }
    };

    const handleHospitalChange = () => {
      const newHospitalId = sessionStorage.getItem('selectedHospitalId') || '';
      if (newHospitalId !== hospitalId) {
        setHospitalId(newHospitalId);
        console.log('🏥 Unified - Hospital changed via custom event to:', newHospitalId);
        loadedMonthsRef.current.clear();
        setAppointmentCounts({});
        setAppointmentCountsByStatus({});
        loadAppointments();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('hospitalChange', handleHospitalChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('hospitalChange', handleHospitalChange);
    };
  }, [hospitalId]);

  const loadAppointments = useCallback(async (page: number = currentPage, size: number = pageSize) => {
    if (!hospitalId) {
      console.log('🏥 No hospital selected, skipping load');
      return;
    }

    const startTime = performance.now();
    setLoading(true);
    setError(null);
    try {
      const searchParams = {
        page: page,
        size: size,
        search: searchTerm,
        appointmentDate: dateFilter || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        hospitalId: hospitalId,
        sort: ['appointmentDate,asc']
      };

      console.log('📤 Unified API Request:', searchParams);
      console.log('📅 Date Filter Used:', dateFilter);
      const response = await searchAppointments(searchParams);
      console.log('📥 Unified API Response:', response);

      if (response && response.content && Array.isArray(response.content)) {
        console.log('📋 Processing', response.content.length, 'appointments from API');
        
        const transformedAppointments = response.content.map((item: any) => ({
          id: item.id,
          patientId: item.patient?.id || '',
          doctorId: item.doctor?.id || '',
          appointmentDate: item.appointmentDate,
          appointmentTime: item.appointmentTime,
          status: 'scheduled' as const, 
          reason: item.reason || '',
          notes: item.notes || '',
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
          patient: item.patient ? {
            id: item.patient.id,
            firstName: item.patient.firstName || '',
            lastName: item.patient.lastName || '',
            email: item.patient.email || '',
            phone: item.patient.phone || '',
            dateOfBirth: '',
            gender: 'male' as const,
            address: '',
            emergencyContact: '',
            emergencyPhone: '',
            bloodType: '',
            allergies: [],
            medicalHistory: '',
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
          } : undefined,
          doctor: item.doctor ? {
            id: item.doctor.id,
            hospitalId: item.hospitalId || '',
            nameSpecilization: item.doctor.nameSpecilization || '',
            firstName: item.doctor.firstName || '',
            lastName: item.doctor.lastName || '',
            email: item.doctor.email || '',
            phone: item.doctor.phone || '',
            specializations: [],
            degrees: [],
            department: item.departmentDTO ? {
              id: item.departmentDTO.id,
              name: item.departmentDTO.name,
              active: item.departmentDTO.active
            } : { id: '1', name: 'General Medicine', active: true },
            experience: 0,
            consultationCharge: 0,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
            active: item.doctor.active !== undefined ? item.doctor.active : true,
            specialization: item.specializationDTO?.speciality || 'General Medicine',
            licenseNumber: '',
            availability: [],
          } : undefined,
        }));
        
        console.log('📋 Transformed appointments:', transformedAppointments);
        setAppointments(transformedAppointments);
        
        setTotalElements(response.totalElements || 0);
        setTotalPages(response.totalPages || 0);
        setCurrentPage(response.pageNumber || 0);
        
        const endTime = performance.now();
        setPerformanceMetrics({
          loadTime: Math.round(endTime - startTime),
          recordCount: response.content?.length || 0,
          lastUpdated: new Date()
        });
      } else {
        console.log('📭 No appointments found or invalid response structure');
        setAppointments([]);
        setTotalElements(0);
        setTotalPages(0);
        setCurrentPage(0);
      }
    } catch (error) {
      console.error('Error loading appointments:', error);
      setError('Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  }, [hospitalId, searchTerm, statusFilter, dateFilter, currentPage, pageSize]);

  const loadAppointmentCounts = useCallback(async (month: Date, forceReload: boolean = false) => {
    if (!hospitalId || loadingCounts) return;

    const monthKey = `${month.getFullYear()}-${month.getMonth()}-${hospitalId}`;
    if (!forceReload && loadedMonthsRef.current.has(monthKey)) {
      console.log('📅 Month already loaded, skipping API calls');
      return;
    }

    setLoadingCounts(true);
    try {
      const year = month.getFullYear();
      const monthNum = month.getMonth();
      
      console.log('📅 Loading appointment counts for:', { year, monthNum: monthNum + 1, hospitalId, forceReload });
      
      const response = await getAppointmentByYearMonth(hospitalId, year, monthNum + 1);
      console.log('📅 Monthly appointment API response:', response);
      
      if (response && response.data) {
        const counts: Record<string, number> = {};
        const statusCounts: Record<string, Record<string, number>> = {};
       
        response.data.forEach((dayData: any) => {
          const date = dayData.date;
          let totalCount = 0;
          
          if (!statusCounts[date]) {
            statusCounts[date] = {};
          }
          
      
          dayData.countList.forEach((countItem: any) => {
            const status = countItem.status.toLowerCase(); 
            const count = countItem.count;
            
            totalCount += count;
            statusCounts[date][status] = count;
          });
          
         
          if (totalCount > 0) {
            counts[date] = totalCount;
          }
        });
        
        setAppointmentCounts(counts);
        setAppointmentCountsByStatus(statusCounts);
        
        console.log('📅 Processed appointment counts:', { counts, statusCounts });
      }
      
  
      loadedMonthsRef.current.add(monthKey);
      console.log('📅 Month loaded successfully:', monthKey);
      
    } catch (error) {
      console.error('Error loading appointment counts:', error);
    } finally {
      setLoadingCounts(false);
    }
  }, [hospitalId]);

  useEffect(() => {
    if (viewMode === 'calendar' && hospitalId) {
      console.log('📅 Loading appointment counts for calendar view');
      loadAppointmentCounts(currentMonth, false); 
      
      if (!selectedDate && !dateFilter && Object.keys(appointmentCounts).length === 0) {
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        console.log('📅 Setting default date to today on initial calendar view:', todayStr);
        setSelectedDate(today);
        setDateFilter(todayStr);
        setStatusFilter('all');
      }
    }
  }, [viewMode, hospitalId]); 

  useEffect(() => {
    if (viewMode === 'calendar' && hospitalId && Object.keys(appointmentCounts).length === 0) {
      console.log('📅 Initial load of appointment counts for calendar');
      loadAppointmentCounts(currentMonth, false); 
      
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      console.log('📅 Setting default selected date to today on first load:', todayStr);
      setSelectedDate(today);
      setDateFilter(todayStr);
      setStatusFilter('all');
    }
  }, [viewMode, hospitalId]);

  useEffect(() => {
    if (viewMode === 'calendar' && hospitalId) {
      console.log('📅 Month changed, loading appointment counts for:', currentMonth.getMonth() + 1, currentMonth.getFullYear());
      loadAppointmentCounts(currentMonth, true); 
    }
  }, [currentMonth]);

  useEffect(() => {
    if (!hospitalId) return;
    
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
    
    const timeout = setTimeout(() => {
      setCurrentPage(0); 
      loadAppointments(0, pageSize);
    }, 300);
    
    setSearchTimeout(timeout);
    
    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [searchTerm, statusFilter, dateFilter, hospitalId, pageSize]);

  useEffect(() => {
    if (!hospitalId) return;
    setCurrentPage(0);
    loadAppointments(0, pageSize);
  }, [hospitalId]);


  const clearDateFilter = () => {
    setDateFilter('');
    setSelectedDate(null);
  };

  const goToPreviousMonth = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() - 1);
    setCurrentMonth(newMonth);
    
    setSelectedDate(null);
    setDateFilter('');
    setAppointments([]); 
    
    console.log('📅 Navigated to previous month, cleared selections and appointments');
  };

  const goToNextMonth = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() + 1);
    setCurrentMonth(newMonth);
    
    setSelectedDate(null);
    setDateFilter('');
    setAppointments([]); 
    
    console.log('📅 Navigated to next month, cleared selections and appointments');
  };

  const goToToday = () => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    setCurrentMonth(today);
    setSelectedDate(today);
    setStatusFilter('all');
    setDateFilter(todayStr);
    
    console.log('📅 Navigated to today via Today button:', todayStr);
  };

  const getFilteredAppointments = () => {
    console.log('🔍 getFilteredAppointments called:', {
      selectedDate: selectedDate?.toISOString().split('T')[0],
      dateFilter,
      appointmentsLength: appointments.length,
      appointments: appointments.map(apt => ({ id: apt.id, date: apt.appointmentDate, patient: apt.patient?.firstName }))
    });
    
    if (!selectedDate && !dateFilter) {
      console.log('🔍 No date filter, returning all appointments:', appointments.length);
      return appointments;
    }
    
    const dateStr = dateFilter || (selectedDate ? selectedDate.toISOString().split('T')[0] : '');
    
    const filtered = appointments.filter(appointment => {
      const match = appointment.appointmentDate === dateStr;
      console.log('🔍 Comparing:', appointment.appointmentDate, 'vs', dateStr, '=', match);
      return match;
    });
    
    console.log('🔍 Filtered appointments:', filtered.length, filtered);
    return filtered;
  };

  const handleViewAppointment = (appointment: Appointment) => {
    setViewingAppointment(appointment);
    setEditingAppointment(null);
    setShowAppointmentForm(true);
  };

  const handleEditAppointment = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setViewingAppointment(null);
    setShowAppointmentForm(true);
  };

  const handleDeleteAppointment = async (appointment: Appointment) => {
    if (window.confirm(`Are you sure you want to delete this appointment?`)) {
      try {
        console.log('Delete appointment:', appointment.id);
        setAppointments(prev => prev.filter(apt => apt.id !== appointment.id));
      } catch (error) {
        console.error('Error deleting appointment:', error);
      }
    }
  };

  const handleAppointmentSave = (appointmentData: Partial<Appointment>) => {
    if (editingAppointment) {
      setAppointments(prev => prev.map(apt => 
        apt.id === editingAppointment.id 
          ? { ...apt, ...appointmentData }
          : apt
      ));
    } else {
      const newAppointment: Appointment = {
        id: `AP${Date.now()}`,
        patientId: appointmentData.patientId || '',
        doctorId: appointmentData.doctorId || '',
        appointmentDate: appointmentData.appointmentDate || '',
        appointmentTime: appointmentData.appointmentTime || '',
        status: (appointmentData.status as 'scheduled' | 'completed' | 'cancelled' | 'no-show') || 'scheduled',
        reason: appointmentData.reason || '',
        notes: appointmentData.notes || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        patient: appointmentData.patient,
        doctor: appointmentData.doctor,
      };
      setAppointments(prev => [newAppointment, ...prev]);
    }
    
    setShowAppointmentForm(false);
    setEditingAppointment(null);
    setViewingAppointment(null);
  };

  const handleAppointmentCancel = () => {
    setShowAppointmentForm(false);
    setEditingAppointment(null);
    setViewingAppointment(null);
  };

  const goToPage = (page: number) => {
    if (page < 0 || page >= totalPages) return;
    setCurrentPage(page);
    loadAppointments(page, pageSize);
  };

  const goToPreviousPage = () => {
    if (currentPage > 0) {
      goToPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages - 1) {
      goToPage(currentPage + 1);
    }
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(0);
    loadAppointments(0, newPageSize);
  };

  const currentPageDisplay = useMemo(() => currentPage + 1, [currentPage]);
  const paginatedAppointments = useMemo(() => appointments, [appointments]); 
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
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTime = (time: string) => {
    return time ? time.substring(0, 5) : 'N/A';
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header with Toggle */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Appointments</h1>
          <p className="text-gray-600">Manage patient appointments and schedules</p>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* View Toggle */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => {
                setViewMode('list');
                setSelectedDate(null);
                setDateFilter('');
              }}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              title="List View"
            >
              <List className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'calendar'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              title="Calendar View"
            >
              <Calendar className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={onAddAppointment}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>New Appointment</span>
          </button>
        </div>
      </div>

    {/* Hospital Selection Info */}
     {/*  {hospitalId && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
              <span className="text-sm text-blue-800">
                Viewing appointments for Hospital: <strong>{hospitalId}</strong>
              </span>
            </div>
            {performanceMetrics && (
              <div className="text-xs text-blue-600">
                Loaded {performanceMetrics.recordCount} records in {performanceMetrics.loadTime}ms
              </div>
            )}
          </div>
        </div>
      )} */} 

      {/* No Hospital Selected Message */}
      {!hospitalId && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></div>
            <p className="text-sm text-yellow-800">
              Please select a hospital from the dropdown in the top bar to view appointments.
            </p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters - Only show in List View */}
      {viewMode === 'list' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={hospitalId ? "Search appointments..." : "Select a hospital first to search appointments..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                disabled={!hospitalId}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="w-5 h-5 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  disabled={!hospitalId}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="no-show">No Show</option>
                </select>
              </div>
              <div className="flex items-center space-x-2">
                <CalendarIcon className="w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => {
                    setDateFilter(e.target.value);
                    setSelectedDate(e.target.value ? new Date(e.target.value) : null);
                  }}
                  disabled={!hospitalId}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
                {dateFilter && (
                  <button
                    onClick={clearDateFilter}
                    className="p-1 text-gray-400 hover:text-gray-600"
                    title="Clear date filter"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Content based on view mode */}
      {viewMode === 'list' ? (
        <div className="space-y-4">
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
                    {paginatedAppointments.map((appointment) => (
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
                              <div className="text-sm text-gray-500">{appointment.patient?.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {appointment.doctor?.firstName} {appointment.doctor?.lastName}
                          </div>
                          <div className="text-sm text-gray-500">{appointment.doctor?.specialization}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center text-sm text-gray-900">
                            <CalendarIcon className="w-4 h-4 mr-2 text-gray-400" />
                            {formatDate(appointment.appointmentDate)}
                          </div>
                          <div className="flex items-center text-sm text-gray-500 mt-1">
                            <Clock className="w-4 h-4 mr-2 text-gray-400" />
                            {formatTime(appointment.appointmentTime)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 max-w-xs truncate">
                            {appointment.reason}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(appointment.status)}`}>
                            {appointment.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <button 
                              onClick={() => handleViewAppointment(appointment)}
                              className="text-blue-600 hover:text-blue-900 p-1"
                              title="View Appointment"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleEditAppointment(appointment)}
                              className="text-green-600 hover:text-green-900 p-1"
                              title="Edit Appointment"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteAppointment(appointment)}
                              className="text-red-600 hover:text-red-900 p-1"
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
              </div>
            )}
            
            {appointments.length === 0 && !loading && (
              <div className="text-center py-12">
                <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <div className="text-gray-500">No appointments found matching your criteria.</div>
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                {/* Pagination Navigation */}
                <div className="flex items-center space-x-4">
                  <button
                    onClick={goToPreviousPage}
                    disabled={currentPage === 0}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  <span className="text-sm text-gray-700">
                    Page {currentPageDisplay} of {totalPages}
                  </span>
                  
                  <button
                    onClick={goToNextPage}
                    disabled={currentPage >= totalPages - 1}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>

                {/* Page Size Selector */}
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm text-gray-700">Rows per page:</label>
                    <select
                      value={pageSize}
                      onChange={(e) => handlePageSizeChange(parseInt(e.target.value))}
                      className="px-3 py-1 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value={10}>10 / page</option>
                      <option value={20}>20 / page</option>
                      <option value={30}>30 / page</option>
                    </select>
                  </div>
                  
                  <div className="text-sm text-gray-500">
                    Total: {totalElements.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Enhanced Calendar Navigation */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl shadow-lg border border-blue-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-blue-100 rounded-full">
                    <CalendarIcon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Calendar View</h2>
                    <p className="text-sm text-gray-600">
                      Click on dates to view appointments
                      {Object.keys(appointmentCounts).length > 0 && (
                        <span className="ml-2 text-blue-600 font-medium">
                          • {Object.values(appointmentCounts).reduce((sum, count) => sum + count, 0)} total appointments this month
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                {/* Month Navigation */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={goToPreviousMonth}
                    className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                    title="Previous Month"
                  >
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  
                  <div className="text-center min-w-[200px]">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </h3>
                  </div>
                  
                  <button
                    onClick={goToNextMonth}
                    className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                    title="Next Month"
                  >
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
                
                <button 
                  onClick={goToToday}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-md"
                >
                  Today
                </button>
              </div>
            </div>
          </div>

          {/* Beautiful Calendar Grid */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            {/* Calendar Headers */}
            <div className="grid grid-cols-7 bg-gradient-to-r from-gray-50 to-gray-100">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="p-4 text-center text-sm font-bold text-gray-700 uppercase tracking-wide">
                  {day}
                </div>
              ))}
            </div>
            
            {/* Calendar Days Grid */}
            <div className="grid grid-cols-7">
              {Array.from({ length: 35 }, (_, i) => {
                const today = new Date();
                const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
                const startDate = new Date(firstDay);
                startDate.setDate(startDate.getDate() - firstDay.getDay());
                const currentDate = new Date(startDate);
                currentDate.setDate(startDate.getDate() + i);
                
                if (i === 0 || i === 1 || i === 27 || i === 28) {
                  console.log(`📅 Calendar Grid Day ${i}:`, {
                    firstDay: firstDay.toDateString(),
                    startDate: startDate.toDateString(),
                    currentDate: currentDate.toDateString(),
                    currentDateDay: currentDate.getDate(),
                    currentDateMonth: currentDate.getMonth() + 1,
                    currentDateYear: currentDate.getFullYear()
                  });
                }
                
                const isCurrentMonth = currentDate.getMonth() === currentMonth.getMonth();
                const isToday = currentDate.toDateString() === today.toDateString();
                const isSelected = selectedDate && currentDate.toDateString() === selectedDate.toDateString();
                const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
                const appointmentCount = appointmentCounts[dateStr] || 0;
                const hasAppointments = appointmentCount > 0;
                const statusCounts = appointmentCountsByStatus[dateStr] || {};
                
                return (
                  <button
                    key={i}
                    onClick={() => {
                      setSelectedDate(currentDate);
                      const localDateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
                      console.log('📅 Calendar Date Clicked:', {
                        clickedDate: currentDate.getDate(),
                        clickedMonth: currentDate.getMonth() + 1,
                        clickedYear: currentDate.getFullYear(),
                        localDateStr: localDateStr,
                        isoString: currentDate.toISOString(),
                        dateString: currentDate.toDateString(),
                        currentMonth: currentMonth.getMonth() + 1,
                        currentYear: currentMonth.getFullYear()
                      });
                      setStatusFilter('all');
                      setDateFilter(localDateStr);
                      
                      console.log('📅 Forcing load appointments for date:', localDateStr);
                    }}
                    className={`relative p-4 h-20 text-sm rounded-lg transition-all duration-200 hover:scale-105 ${
                      isCurrentMonth 
                        ? 'text-gray-900 hover:bg-blue-50 hover:shadow-md' 
                        : 'text-gray-400 hover:bg-gray-50'
                    } ${
                      isToday 
                        ? 'bg-blue-100 text-blue-700 font-bold ring-2 ring-blue-300' 
                        : ''
                    } ${
                      isSelected 
                        ? 'bg-blue-600 text-white font-bold shadow-lg transform scale-95' 
                        : ''
                    } ${
                      hasAppointments && !isSelected
                        ? 'bg-blue-50 border border-blue-200' 
                        : ''
                    }`}
                  >
                    <div className="flex flex-col items-center justify-center h-full">
                      <span className="text-lg font-semibold">{currentDate.getDate()}</span>
                      
                      {/* Only show count badge for dates with appointments > 0 */}
                      {hasAppointments && (
                        <div className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          isSelected 
                            ? 'bg-white text-blue-600 border-2 border-blue-600' 
                            : 'bg-blue-500 text-white'
                        }`}>
                          {appointmentCount > 99 ? '99+' : appointmentCount}
                        </div>
                      )}
                      
                      {/* Status breakdown tooltip */}
                      {hasAppointments && Object.keys(statusCounts).length > 0 && (
                        <div className="absolute bottom-0 left-0 right-0 bg-blue-100 border border-blue-200 text-blue-800 text-xs p-1 rounded-b-lg opacity-0 hover:opacity-100 transition-opacity duration-200">
                          <div className="flex flex-wrap gap-1 justify-center">
                            {Object.entries(statusCounts).map(([status, count]) => (
                              count > 0 && (
                                <span key={status} className="px-1 py-0.5 bg-blue-500 text-white rounded text-xs">
                                  {status}: {count}
                                </span>
                              )
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            
            {/* Loading indicator for counts */}
            {loadingCounts && (
              <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  <span className="text-sm text-gray-600">Loading appointment counts...</span>
                </div>
              </div>
            )}
          </div>

          {/* Selected Date Info */}
          {selectedDate ? (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <CalendarIcon className="w-5 h-5 text-blue-600 mr-2" />
                  <span className="text-sm text-blue-800">
                    Appointments for <strong>{selectedDate.toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}</strong>
                  </span>
                </div>
                <button
                  onClick={clearDateFilter}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  Clear Date
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <div className="flex items-center">
                <CalendarIcon className="w-5 h-5 text-gray-400 mr-2" />
                <span className="text-sm text-gray-600">
                  Click on a date in the calendar above to view appointments
                </span>
              </div>
            </div>
          )}

          {/* Appointments Table - Filtered by selected date */}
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
                    {getFilteredAppointments().map((appointment) => (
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
                              <div className="text-sm text-gray-500">{appointment.patient?.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {appointment.doctor?.firstName} {appointment.doctor?.lastName}
                          </div>
                          <div className="text-sm text-gray-500">{appointment.doctor?.specialization}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center text-sm text-gray-900">
                            <CalendarIcon className="w-4 h-4 mr-2 text-gray-400" />
                            {formatDate(appointment.appointmentDate)}
                          </div>
                          <div className="flex items-center text-sm text-gray-500 mt-1">
                            <Clock className="w-4 h-4 mr-2 text-gray-400" />
                            {formatTime(appointment.appointmentTime)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 max-w-xs truncate">
                            {appointment.reason}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(appointment.status)}`}>
                            {appointment.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <button 
                              onClick={() => handleViewAppointment(appointment)}
                              className="text-blue-600 hover:text-blue-900 p-1"
                              title="View Appointment"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleEditAppointment(appointment)}
                              className="text-green-600 hover:text-green-900 p-1"
                              title="Edit Appointment"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteAppointment(appointment)}
                              className="text-red-600 hover:text-red-900 p-1"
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
              </div>
            )}
            
            {getFilteredAppointments().length === 0 && !loading && (
              <div className="text-center py-12">
                <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <div className="text-gray-500">
                  {selectedDate 
                    ? `No appointments found for ${selectedDate.toLocaleDateString()}.` 
                    : 'No appointments found matching your criteria.'
                  }
                </div>
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                {/* Pagination Navigation */}
                <div className="flex items-center space-x-4">
                  <button
                    onClick={goToPreviousPage}
                    disabled={currentPage === 0}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  <span className="text-sm text-gray-700">
                    Page {currentPageDisplay} of {totalPages}
                  </span>
                  
                  <button
                    onClick={goToNextPage}
                    disabled={currentPage >= totalPages - 1}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>

                {/* Page Size Selector */}
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm text-gray-700">Rows per page:</label>
                    <select
                      value={pageSize}
                      onChange={(e) => handlePageSizeChange(parseInt(e.target.value))}
                      className="px-3 py-1 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value={10}>10 / page</option>
                      <option value={20}>20 / page</option>
                      <option value={30}>30 / page</option>
                    </select>
                  </div>
                  
                  <div className="text-sm text-gray-500">
                    Total: {totalElements.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Appointment Form Modal */}
      {showAppointmentForm && (
        <AppointmentForm
          appointment={editingAppointment || viewingAppointment || undefined}
          onSave={handleAppointmentSave}
          onCancel={handleAppointmentCancel}
          viewMode={!!viewingAppointment}
        />
      )}
    </div>
  );
}
