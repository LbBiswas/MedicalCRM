import React, { useEffect } from 'react';
import {
  Bell,
  Search,
  User,
  LogOut,
  Settings,
  Shield,
  ChevronDown,
  X,
  Check,
  AlertCircle,
  Info,
  Clock,
} from 'lucide-react';
import { getHospital } from '../../services/api';
import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { getCurrentHospitalCode, changeHospital } from '../../utils/hospitalManager';
import { useAuth } from '../../context/useAuth';

interface HospitalOption {
  id: string;
  userId: string;
  hospitalId: string;
  employeeId: string;
  hospitalName?: string;
}

// Mock notifications data
const mockNotifications = [
  {
    id: '1',
    title: 'New Patient Admission',
    message: 'John Smith has been admitted to ICU Ward A',
    type: 'info',
    time: '5 minutes ago',
    read: false,
  },
  {
    id: '2',
    title: 'Appointment Reminder',
    message: 'Dr. Emily Davis has 3 appointments in the next hour',
    type: 'warning',
    time: '15 minutes ago',
    read: false,
  },
  {
    id: '3',
    title: 'Medicine Stock Alert',
    message: 'Paracetamol stock is running low (25 units remaining)',
    type: 'alert',
    time: '1 hour ago',
    read: true,
  },
  {
    id: '4',
    title: 'System Update',
    message: 'Hospital management system updated successfully',
    type: 'success',
    time: '2 hours ago',
    read: true,
  },
  {
    id: '5',
    title: 'Equipment Maintenance',
    message: 'MRI machine maintenance scheduled for tomorrow',
    type: 'info',
    time: '3 hours ago',
    read: true,
  },
];

export default function Header() {
  const [showNotifications, setShowNotifications] = React.useState(false);
  const [showProfileMenu, setShowProfileMenu] = React.useState(false);
  const [notifications, setNotifications] = React.useState(mockNotifications);
  const [selectedHospital, setSelectedHospital] = React.useState('');

  const { logout, user: authUser } = useAuth();

  // Get user data from session storage (set by JWT decoding in App.tsx)
  const userName = sessionStorage.getItem('userName') || authUser?.username || 'Unknown User';
  const userFullName = sessionStorage.getItem('userFullName') || authUser?.fullName || userName;
  const userEmail = sessionStorage.getItem('userEmail') || authUser?.email || 'No email available';

  // Use React Query to fetch hospitals
  const {
    data: hospitals,
    isLoading: hospitalsLoading,
    isSuccess: hospitalsSuccess,
    error: hospitalsError,
  }: UseQueryResult<HospitalOption[]> = useQuery({
    queryKey: ['hospitals'],
    queryFn: async () => {
      try {
        const res = await getHospital();
        if (Array.isArray(res)) return res;
        if (res && Array.isArray(res.content)) return res.content;
        if (res && Array.isArray(res.data)) return res.data;
        return [];
      } catch (error) {
        console.error('Error fetching hospitals:', error);
        return [];
      }
    },
    enabled: !!userName, // Only fetch if userName is available
  });

  useEffect(() => {
    if (hospitalsSuccess && hospitals && hospitals.length > 0) {
      // Check if there's already a selected hospital in session storage
      const storedHospitalId = getCurrentHospitalCode();
      if (storedHospitalId && hospitals.find((h) => h.hospitalId === storedHospitalId)) {
        setSelectedHospital(storedHospitalId);
      } else {
        // Set first hospital as default
        const defaultHospital = hospitals[0].hospitalId || '';
        setSelectedHospital(defaultHospital);
        changeHospital(defaultHospital);
      }
    }
  }, [hospitalsSuccess, hospitals]);

  // Parse full name into first and last name
  const nameparts = userFullName.split(' ');
  const firstName = nameparts[0] || 'User';
  const lastName = nameparts.slice(1).join(' ') || '';

  const user = {
    firstName,
    lastName,
    username: userName,
    roles: ['admin'], // Default role, could be enhanced to come from JWT
    email: userEmail,
    phone: '+91 98765 43210', // Could be enhanced to come from JWT if available
    department: 'Administration', // Could be enhanced to come from JWT if available
    joinDate: '2020-01-15', // Could be enhanced to come from JWT if available
  };

  // Logout handler function
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'alert':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case 'success':
        return <Check className="w-4 h-4 text-green-500" />;
      default:
        return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  const markAsRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 px-4 sm:px-6 py-4 relative">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative min-w-0 w-full lg:w-72 xl:w-96">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search patients, doctors, appointments..."
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          {/* Hospital Dropdown */}
          <div className="min-w-0">
            <label
              htmlFor="hospital-select"
              className="block sm:inline text-sm font-medium text-gray-700 sm:mr-2"
            >
              Select Hospital
            </label>
            <select
              id="hospital-select"
              value={selectedHospital}
              onChange={(e) => {
                const newHospitalId = e.target.value;
                setSelectedHospital(newHospitalId);

                if (newHospitalId) {
                  // Get hospital name if available
                  const selected = hospitals?.find(
                    (hospital) => hospital.hospitalId === newHospitalId
                  );
                  const hospitalName = selected?.hospitalName || selected?.hospitalId || '';

                  // Use utility function to handle the complete hospital change operation
                  changeHospital(newHospitalId, hospitalName);
                } else {
                  // Handle deselection
                  changeHospital(null);
                }
              }}
              className="mt-1 sm:mt-0 w-full sm:w-auto max-w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent sm:min-w-[180px]"
              disabled={hospitalsLoading}
            >
              {hospitalsLoading ? (
                <option value="">Loading hospitals...</option>
              ) : hospitalsError ? (
                <option value="">Error loading hospitals</option>
              ) : !hospitals || hospitals.length === 0 ? (
                <option value="">No hospitals available</option>
              ) : (
                <>
                  <option value="">-- Select Hospital --</option>
                  {hospitals.map((hosp) => (
                    <option key={hosp.id || hosp.hospitalId} value={hosp.hospitalId}>
                      {hosp.hospitalId}
                      {/* {hosp.employeeId ? ` - ${hosp.employeeId}` : ''} */}
                    </option>
                  ))}
                </>
              )}
            </select>
            {hospitalsError && (
              <div className="text-red-500 text-xs mt-1">
                Failed to load hospitals. Please refresh the page.
              </div>
            )}
          </div>
        </div>

        <div className="flex min-w-0 items-center justify-end gap-3 sm:gap-4">
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-96 overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
                  <div className="flex items-center space-x-2">
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        Mark all as read
                      </button>
                    )}
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map((notification) => (
                      <div
                        key={notification.id}
                        onClick={() => markAsRead(notification.id)}
                        className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                          !notification.read ? 'bg-blue-50' : ''
                        }`}
                      >
                        <div className="flex items-start space-x-3">
                          {getNotificationIcon(notification.type)}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p
                                className={`text-sm font-medium ${!notification.read ? 'text-gray-900' : 'text-gray-700'}`}
                              >
                                {notification.title}
                              </p>
                              {!notification.read && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                            <div className="flex items-center mt-2 text-xs text-gray-500">
                              <Clock className="w-3 h-3 mr-1" />
                              {notification.time}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-gray-500">
                      <Bell className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <p>No notifications</p>
                    </div>
                  )}
                </div>
                <div className="p-3 border-t border-gray-200 bg-gray-50">
                  <button className="w-full text-sm text-blue-600 hover:text-blue-800 transition-colors">
                    View all notifications
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Profile Menu */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex min-w-0 items-center space-x-3 cursor-pointer hover:bg-gray-100 rounded-lg p-2 transition-colors"
            >
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div className="hidden min-w-0 text-sm text-left sm:block">
                <p className="font-medium text-gray-900 truncate">
                  {user.firstName} {user.lastName}
                </p>
                <div className="flex items-center space-x-2">
                  <p className="text-gray-500 truncate">{user.username}</p>
                  <span className="px-2 py-0.5 bg-red-100 text-red-800 text-xs rounded-full">
                    Admin
                  </span>
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>
            {/* Profile Dropdown */}
            {showProfileMenu && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                {/* Profile Header */}
                <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
                      <User className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {user.firstName} {user.lastName}
                      </h3>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 mt-1">
                        {user.roles[0]?.toUpperCase() || 'USER'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Profile Details */}
                <div className="p-4 space-y-3 border-b border-gray-200">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Phone</p>
                      <p className="font-medium text-gray-900">{user.phone}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Department</p>
                      <p className="font-medium text-gray-900">{user.department}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Join Date</p>
                      <p className="font-medium text-gray-900">
                        {new Date(user.joinDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Status</p>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Active
                      </span>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="p-2">
                  <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                    <User className="w-4 h-4" />
                    <span>My Profile</span>
                  </button>
                  <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                    <Settings className="w-4 h-4" />
                    <span>Account Settings</span>
                  </button>
                  <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                    <Shield className="w-4 h-4" />
                    <span>Privacy & Security</span>
                  </button>
                  <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                    <Bell className="w-4 h-4" />
                    <span>Notification Settings</span>
                  </button>
                  <hr className="my-2" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Click outside to close dropdowns */}
      {(showNotifications || showProfileMenu) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowNotifications(false);
            setShowProfileMenu(false);
          }}
        />
      )}
    </header>
  );
}
