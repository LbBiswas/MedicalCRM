import React from 'react';
import { 
  Users, 
  Calendar, 
  FileText, 
  Building2, 
  Activity,
  Home,
  Pill,
  Bed,
  TestTube,
  Receipt,
  User,
  Plus
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';


const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/' },
  { id: 'patients', label: 'Patients', icon: Users, path: '/patients' },
  { id: 'doctors', label: 'Doctors', icon: User, path: '/doctors' },
  { id: 'appointments', label: 'Appointments', icon: Calendar, path: '/appointments' },
  { id: 'medical-records', label: 'Medical Records', icon: FileText, path: '/medical-records' },
  { id: 'medicines', label: 'Medicines', icon: Pill, path: '/medicines' },
  { id: 'icu', label: 'ICU', icon: Activity, path: '/icu' },
  { id: 'non-icu', label: 'Non-ICU', icon: Bed, path: '/non-icu' },
  { id: 'medical-tests', label: 'Medical Tests', icon: TestTube, path: '/medical-tests' },
  { id: 'bills', label: 'Bills', icon: Receipt, path: '/bills' },
  { id: 'bill-entry', label: 'Bill Entry', icon: Receipt, path: '/bills/entry' },
  { id: 'create-bill', label: 'Create Bill', icon: Plus, path: '/bills/create' },
  { id: 'departments', label: 'Departments', icon: Building2, path: '/departments' },
  { id: 'about', label: 'About Us', icon: Building2, path: '/about' },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <div className="w-64 bg-white shadow-lg h-full">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Hospital App</h1>
            <p className="text-sm text-gray-500">Hospital Management</p>
          </div>
        </div>
      </div>
      
      <nav className="mt-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.id}
              to={item.path}
              className={`w-full flex items-center space-x-3 px-6 py-3 text-left transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-blue-700' : 'text-gray-500'}`} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
