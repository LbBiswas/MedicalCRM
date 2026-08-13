import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Calendar,
  FileText,
  Building2,
  Clock,
  Stethoscope,
  RefreshCw,
  AlertCircle,
  WalletCards,
  ListChecks,
  ScanLine,
  TestTube2,
} from 'lucide-react';
import {
  getAppointmentCount,
  getDepartments,
  getDoctors,
  getPatients,
  searchAppointments,
  searchMedicalRecords,
} from '../../services/api';
import type { AppointmentDto, MedicalRecordListItemDto } from '../../types/api';
import { useAuth } from '../../context/useAuth';
import { getCurrentHospitalId } from '../../utils/hospitalManager';
import { hasPermission } from '../../utils/permissions';
import { BILLING_PERMISSIONS, BILLING_ROUTES } from '../../features/billing/constants';
import { RADIOLOGY_PERMISSIONS, RADIOLOGY_ROUTES } from '../../features/radiology/constants';
import { LABORATORY_PERMISSIONS } from '../../features/laboratory/permissions';
import { LABORATORY_ROUTES } from '../../features/laboratory/constants';

interface DashboardStats {
  patients: number;
  doctors: number;
  departments: number;
  todayAppointments: number;
  medicalRecords: number;
}

interface DashboardState {
  stats: DashboardStats;
  appointments: AppointmentDto[];
  recentMedicalRecords: MedicalRecordListItemDto[];
}

const emptyState: DashboardState = {
  stats: {
    patients: 0,
    doctors: 0,
    departments: 0,
    todayAppointments: 0,
    medicalRecords: 0,
  },
  appointments: [],
  recentMedicalRecords: [],
};

const todayIsoDate = () => new Date().toISOString().slice(0, 10);

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'scheduled':
    case 'checked_in':
      return 'bg-blue-100 text-blue-800';
    case 'cancelled':
    case 'no_show':
      return 'bg-red-100 text-red-800';
    case 'locked':
      return 'bg-gray-100 text-gray-800';
    case 'amended':
      return 'bg-amber-100 text-amber-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const formatStatus = (status: string) => status.replace(/_/g, ' ');

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardState>(emptyState);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const hospitalId = getCurrentHospitalId();

  const canReadPatients = hasPermission(user, 'patients.read');
  const canReadDoctors = hasPermission(user, 'doctors.read');
  const canReadDepartments = hasPermission(user, 'departments.read');
  const canReadAppointments = hasPermission(user, 'appointments.read');
  const canReadMedicalRecords = hasPermission(user, 'medical_records.read');
  const canReadBilling = hasPermission(user, BILLING_PERMISSIONS.READ);
  const canReadBillingServices = hasPermission(user, BILLING_PERMISSIONS.SERVICES_READ);
  const canReadRadiology =
    hasPermission(user, RADIOLOGY_PERMISSIONS.ORDERS_READ) ||
    hasPermission(user, RADIOLOGY_PERMISSIONS.SERVICE_MASTER_READ);
  const canReadRadiologyServices = hasPermission(user, RADIOLOGY_PERMISSIONS.SERVICE_MASTER_READ);
  const canReadLaboratory =
    hasPermission(user, LABORATORY_PERMISSIONS.LAB_TESTS_READ) ||
    hasPermission(user, LABORATORY_PERMISSIONS.LAB_ORDERS_READ);

  const loadDashboard = useCallback(async () => {
    if (!hospitalId) {
      setDashboard(emptyState);
      setError('Select a hospital to load dashboard data.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const today = todayIsoDate();
      const medicalRecordsRequest = canReadMedicalRecords
        ? searchMedicalRecords({ hospitalId, page: 0, size: 5, sort: 'createdAt,desc' })
        : Promise.resolve(null);
      const [
        patientCount,
        doctorCount,
        departmentCount,
        appointmentCount,
        appointments,
        medicalRecordCount,
        recentMedicalRecords,
      ] = await Promise.all([
        canReadPatients
          ? getPatients({ hospitalId, page: 0, size: 1 }).then((page) => page.totalElements)
          : Promise.resolve(0),
        canReadDoctors
          ? getDoctors({ hospitalId, page: 0, size: 1 }).then((page) => page.totalElements)
          : Promise.resolve(0),
        canReadDepartments
          ? getDepartments({ hospitalId, page: 0, size: 1 }).then((page) => page.totalElements)
          : Promise.resolve(0),
        canReadAppointments
          ? getAppointmentCount(hospitalId, today).then((count) => count.count)
          : Promise.resolve(0),
        canReadAppointments
          ? searchAppointments({ hospitalId, appointmentDate: today, page: 0, size: 5 }).then(
              (page) => page.content
            )
          : Promise.resolve([]),
        medicalRecordsRequest.then((page) => page?.totalElements ?? 0),
        medicalRecordsRequest.then((page) => page?.content ?? []),
      ]);

      setDashboard({
        stats: {
          patients: patientCount,
          doctors: doctorCount,
          departments: departmentCount,
          todayAppointments: appointmentCount,
          medicalRecords: medicalRecordCount,
        },
        appointments,
        recentMedicalRecords,
      });
      setLastUpdated(new Date());
    } catch (loadError) {
      const message =
        loadError instanceof Error ? loadError.message : 'Unable to load dashboard data.';
      setDashboard(emptyState);
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [
    canReadAppointments,
    canReadDepartments,
    canReadDoctors,
    canReadMedicalRecords,
    canReadPatients,
    hospitalId,
  ]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const stats = useMemo(
    () => [
      {
        title: 'Total Patients',
        value: dashboard.stats.patients,
        icon: Users,
        color: 'bg-blue-500',
      },
      {
        title: "Today's Appointments",
        value: dashboard.stats.todayAppointments,
        icon: Calendar,
        color: 'bg-green-500',
      },
      {
        title: 'Medical Records',
        value: dashboard.stats.medicalRecords,
        icon: FileText,
        color: 'bg-purple-500',
      },
      {
        title: 'Departments',
        value: dashboard.stats.departments,
        icon: Building2,
        color: 'bg-orange-500',
      },
      { title: 'Doctors', value: dashboard.stats.doctors, icon: Stethoscope, color: 'bg-cyan-500' },
    ],
    [dashboard.stats]
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Live operational summary for the selected hospital.</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Clock className="w-4 h-4" />
            <span>
              Last updated: {lastUpdated ? lastUpdated.toLocaleTimeString() : 'Not loaded'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="inline-flex items-center px-3 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {isLoading ? '...' : stat.value.toLocaleString()}
                </p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Today's Appointments</h2>
              <Calendar className="w-5 h-5 text-gray-400" />
            </div>
          </div>
          <div className="p-6">
            {isLoading ? (
              <div className="text-sm text-gray-500">Loading appointments...</div>
            ) : dashboard.appointments.length === 0 ? (
              <div className="text-sm text-gray-500">
                {canReadAppointments
                  ? 'No appointments scheduled for today.'
                  : 'You do not have access to appointment summaries.'}
              </div>
            ) : (
              <div className="space-y-4">
                {dashboard.appointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {appointment.patientDTO?.fullName || 'Patient'}
                        </p>
                        <p className="text-sm text-gray-600">
                          {appointment.doctorDTO?.fullName || 'Doctor'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-sm font-medium text-gray-900">
                        {appointment.appointmentTime}
                      </span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}
                      >
                        {formatStatus(appointment.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Recent Medical Records</h2>
              <FileText className="w-5 h-5 text-gray-400" />
            </div>
          </div>
          <div className="p-6">
            {isLoading ? (
              <div className="text-sm text-gray-500">Loading records...</div>
            ) : dashboard.recentMedicalRecords.length === 0 ? (
              <div className="text-sm text-gray-500">
                {canReadMedicalRecords
                  ? 'No medical records found.'
                  : 'You do not have access to medical record summaries.'}
              </div>
            ) : (
              <div className="space-y-4">
                {dashboard.recentMedicalRecords.map((record) => (
                  <div key={record.id} className="p-4 rounded-lg border border-gray-200 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900">
                        {record.recordType.toUpperCase()}
                      </p>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(record.status)}`}
                      >
                        {formatStatus(record.status)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(record.recordDate).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Quick Actions</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {canReadPatients && (
              <Link
                to="/patients"
                className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors text-center border border-blue-200 block"
              >
                <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-blue-900">Patients</span>
              </Link>
            )}
            {canReadDoctors && (
              <Link
                to="/doctors"
                className="p-4 bg-cyan-50 hover:bg-cyan-100 rounded-lg transition-colors text-center border border-cyan-200 block"
              >
                <Stethoscope className="w-6 h-6 text-cyan-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-cyan-900">Doctors</span>
              </Link>
            )}
            {canReadAppointments && (
              <Link
                to="/appointments"
                className="p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors text-center border border-green-200 block"
              >
                <Calendar className="w-6 h-6 text-green-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-green-900">Appointments</span>
              </Link>
            )}
            {canReadMedicalRecords && (
              <Link
                to="/medical-records"
                className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors text-center border border-purple-200 block"
              >
                <FileText className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-purple-900">Medical Records</span>
              </Link>
            )}
            {canReadDepartments && (
              <Link
                to="/departments"
                className="p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors text-center border border-orange-200 block"
              >
                <Building2 className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-orange-900">Departments</span>
              </Link>
            )}
            {canReadBilling && (
              <Link
                to={BILLING_ROUTES.ROOT}
                className="p-4 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors text-center border border-sky-200 block"
              >
                <WalletCards className="w-6 h-6 text-sky-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-sky-900">Billing</span>
              </Link>
            )}
            {canReadLaboratory && (
              <Link
                to={LABORATORY_ROUTES.LABORATORY_ROOT}
                className="p-4 bg-violet-50 hover:bg-violet-100 rounded-lg transition-colors text-center border border-violet-200 block"
              >
                <TestTube2 className="w-6 h-6 text-violet-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-violet-900">Laboratory</span>
              </Link>
            )}
            {canReadBillingServices && (
              <Link
                to={BILLING_ROUTES.SERVICES}
                className="p-4 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors text-center border border-indigo-200 block"
              >
                <ListChecks className="w-6 h-6 text-indigo-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-indigo-900">Billing Services</span>
              </Link>
            )}
            {canReadRadiology && (
              <Link
                to={RADIOLOGY_ROUTES.DASHBOARD}
                className="p-4 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors text-center border border-teal-200 block"
              >
                <ScanLine className="w-6 h-6 text-teal-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-teal-900">Radiology</span>
              </Link>
            )}
            {canReadRadiologyServices && (
              <Link
                to={RADIOLOGY_ROUTES.SERVICES}
                className="p-4 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors text-center border border-emerald-200 block"
              >
                <ListChecks className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-emerald-900">Radiology Services</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
