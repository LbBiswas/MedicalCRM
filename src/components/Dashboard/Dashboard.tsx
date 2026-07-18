import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Calendar, 
  FileText, 
  Building2, 
  Bed, 
  Activity,
  AlertTriangle,
  Clock,
  UserCheck,
  TrendingUp,
  BarChart3,
  Stethoscope
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const stats = [
    { title: 'Total Patients', value: '1,234', icon: Users, color: 'bg-blue-500', change: '+12%' },
    { title: 'Today\'s Appointments', value: '45', icon: Calendar, color: 'bg-green-500', change: '+8%' },
    { title: 'Medical Reports', value: '892', icon: FileText, color: 'bg-purple-500', change: '+15%' },
    { title: 'Departments', value: '12', icon: Building2, color: 'bg-orange-500', change: '0%' },
    { title: 'Available Beds', value: '78', icon: Bed, color: 'bg-red-500', change: '-5%' },
    { title: 'Active Staff', value: '156', icon: UserCheck, color: 'bg-indigo-500', change: '+3%' }
  ];

  const todayAppointments = [
    { id: 1, patient: 'John Doe', doctor: 'Dr. Smith', time: '09:00 AM', status: 'scheduled' },
    { id: 2, patient: 'Jane Wilson', doctor: 'Dr. Johnson', time: '10:30 AM', status: 'completed' },
    { id: 3, patient: 'Mike Brown', doctor: 'Dr. Davis', time: '02:00 PM', status: 'scheduled' },
    { id: 4, patient: 'Sarah Lee', doctor: 'Dr. Wilson', time: '03:30 PM', status: 'scheduled' }
  ];

  const alerts = [
    { id: 1, message: 'Emergency room at 85% capacity', type: 'warning', time: '10 min ago' },
    { id: 2, message: 'Blood bank inventory low', type: 'critical', time: '25 min ago' },
    { id: 3, message: 'Equipment maintenance due', type: 'info', time: '1 hour ago' }
  ];

  const departments = [
    { name: 'Emergency', patients: 23, capacity: 30, occupancy: 77 },
    { name: 'ICU', patients: 18, capacity: 20, occupancy: 90 },
    { name: 'Cardiology', patients: 15, capacity: 25, occupancy: 60 },
    { name: 'Pediatrics', patients: 12, capacity: 20, occupancy: 60 }
  ];

  // Mock data for daily analytics (last 7 days)
  const dailyAnalytics = [
    { day: 'Mon', revenue: 125000, patients: 45, appointments: 52 },
    { day: 'Tue', revenue: 98000, patients: 38, appointments: 41 },
    { day: 'Wed', revenue: 142000, patients: 52, appointments: 58 },
    { day: 'Thu', revenue: 156000, patients: 48, appointments: 55 },
    { day: 'Fri', revenue: 178000, patients: 61, appointments: 67 },
    { day: 'Sat', revenue: 134000, patients: 43, appointments: 49 },
    { day: 'Sun', revenue: 89000, patients: 32, appointments: 38 }
  ];

  const maxRevenue = Math.max(...dailyAnalytics.map(d => d.revenue));
  const maxPatients = Math.max(...dailyAnalytics.map(d => d.patients));
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'critical': return 'border-red-200 bg-red-50 text-red-800';
      case 'warning': return 'border-yellow-200 bg-yellow-50 text-yellow-800';
      case 'info': return 'border-blue-200 bg-blue-50 text-blue-800';
      default: return 'border-gray-200 bg-gray-50 text-gray-800';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's what's happening at your hospital today.</p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Clock className="w-4 h-4" />
          <span>Last updated: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Stats Grid */}
      {/* Analytics Charts - 2 Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Patient Admissions Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Users className="w-5 h-5 text-green-500 mr-2" />
                Patient Admissions
              </h2>
              <span className="text-xs text-gray-500">
                Total: <span className="font-semibold text-green-600">{dailyAnalytics.reduce((sum, d) => sum + d.patients, 0)} patients</span>
              </span>
            </div>
          </div>
          <div className="p-4">
            <div className="flex items-end justify-between h-32 space-x-1 bg-gray-50 rounded-lg p-3">
              {dailyAnalytics.map((data, index) => (
                <div key={index} className="flex flex-col items-center flex-1">
                  <div className="w-full flex flex-col items-center">
                    <div className="text-xs text-gray-700 mb-1 font-medium">{data.patients}</div>
                    <div 
                      className="w-full bg-green-500 rounded-t-md transition-all duration-300 hover:bg-green-600 min-h-[16px]"
                      style={{ height: `${(data.patients / maxPatients) * 80}px` }}
                    ></div>
                  </div>
                  <div className="text-xs font-medium text-gray-800 mt-1">{data.day}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Daily Revenue Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <BarChart3 className="w-5 h-5 text-blue-500 mr-2" />
                Daily Revenue
              </h2>
              <span className="text-xs text-gray-500">
                Total: <span className="font-semibold text-blue-600">₹{(dailyAnalytics.reduce((sum, d) => sum + d.revenue, 0) / 1000).toFixed(0)}k</span>
              </span>
            </div>
          </div>
          <div className="p-4">
            <div className="flex items-end justify-between h-32 space-x-1 bg-gray-50 rounded-lg p-3">
              {dailyAnalytics.map((data, index) => (
                <div key={index} className="flex flex-col items-center flex-1">
                  <div className="w-full flex flex-col items-center">
                    <div className="text-xs text-gray-700 mb-1 font-medium">₹{(data.revenue / 1000).toFixed(0)}k</div>
                    <div 
                      className="w-full bg-blue-500 rounded-t-md transition-all duration-300 hover:bg-blue-600 min-h-[16px]"
                      style={{ height: `${(data.revenue / maxRevenue) * 80}px` }}
                    ></div>
                  </div>
                  <div className="text-xs font-medium text-gray-800 mt-1">{data.day}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-600">{stat.change}</span>
                  <span className="text-sm text-gray-500 ml-1">vs last month</span>
                </div>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Appointments */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Today's Appointments</h2>
              <Calendar className="w-5 h-5 text-gray-400" />
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {todayAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Users className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{appointment.patient}</p>
                      <p className="text-sm text-gray-600">{appointment.doctor}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-gray-900">{appointment.time}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                      {appointment.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Alerts & Notifications */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Critical Alerts</h2>
              <AlertTriangle className="w-5 h-5 text-red-400" />
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div key={alert.id} className={`p-4 rounded-lg border ${getAlertColor(alert.type)}`}>
                  <p className="text-sm font-medium">{alert.message}</p>
                  <p className="text-xs mt-1 opacity-75">{alert.time}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Department Overview */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Department Overview</h2>
            <Activity className="w-5 h-5 text-gray-400" />
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {departments.map((dept, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-900">{dept.name}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    dept.occupancy > 80 ? 'bg-red-100 text-red-800' : 
                    dept.occupancy > 60 ? 'bg-yellow-100 text-yellow-800' : 
                    'bg-green-100 text-green-800'
                  }`}>
                    {dept.occupancy}%
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Patients:</span>
                    <span className="font-medium">{dept.patients}/{dept.capacity}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        dept.occupancy > 80 ? 'bg-red-500' : 
                        dept.occupancy > 60 ? 'bg-yellow-500' : 
                        'bg-green-500'
                      }`}
                      style={{ width: `${dept.occupancy}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Quick Actions</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link to="/patients" className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors text-center border border-blue-200 block">
              <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <span className="text-sm font-medium text-blue-900">Patients</span>
            </Link>
            <Link to="/doctors" className="p-4 bg-cyan-50 hover:bg-cyan-100 rounded-lg transition-colors text-center border border-cyan-200 block">
              <Stethoscope className="w-6 h-6 text-cyan-600 mx-auto mb-2" />
              <span className="text-sm font-medium text-cyan-900">Doctors</span>
            </Link>
            <Link to="/appointments" className="p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors text-center border border-green-200 block">
              <Calendar className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <span className="text-sm font-medium text-green-900">Appointments</span>
            </Link>
            <Link to="/medical-records" className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors text-center border border-purple-200 block">
              <FileText className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <span className="text-sm font-medium text-purple-900">Medical Records</span>
            </Link>
            <Link to="/departments" className="p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors text-center border border-orange-200 block">
              <Building2 className="w-6 h-6 text-orange-600 mx-auto mb-2" />
              <span className="text-sm font-medium text-orange-900">Departments</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
