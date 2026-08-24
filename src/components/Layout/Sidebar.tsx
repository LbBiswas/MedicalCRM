import {
  Users,
  Calendar,
  FileText,
  ClipboardList,
  Building2,
  Activity,
  Home,
  User,
  WalletCards,
  Stethoscope,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAnyPermission, useRole } from '../../hooks/usePermission';
import { BILLING_PERMISSIONS, BILLING_ROUTES } from '../../features/billing';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/' },
  { id: 'patients', label: 'Patients', icon: Users, path: '/patients' },
  { id: 'doctors', label: 'Doctors', icon: User, path: '/doctors' },
  { id: 'appointments', label: 'Appointments', icon: Calendar, path: '/appointments' },
  {
    id: 'doctor-workspace',
    label: 'Doctor Workspace',
    icon: Stethoscope,
    path: '/doctor',
    doctorOnly: true,
  },
  { id: 'medical-records', label: 'Medical Records', icon: FileText, path: '/medical-records' },
  { id: 'prescriptions', label: 'Prescriptions', icon: ClipboardList, path: '/prescriptions' },
  {
    id: 'billing',
    label: 'Billing',
    icon: WalletCards,
    path: BILLING_ROUTES.ROOT,
    permissions: [
      BILLING_PERMISSIONS.READ,
      BILLING_PERMISSIONS.CHARGE_SHEETS_READ,
      BILLING_PERMISSIONS.INVOICES_SEARCH,
    ],
  },
  { id: 'departments', label: 'Departments', icon: Building2, path: '/departments' },
  { id: 'about', label: 'About Us', icon: Building2, path: '/about' },
];

export default function Sidebar() {
  const location = useLocation();
  const canAccessBilling = useAnyPermission([
    BILLING_PERMISSIONS.READ,
    BILLING_PERMISSIONS.CHARGE_SHEETS_READ,
    BILLING_PERMISSIONS.INVOICES_SEARCH,
  ]);
  const canAccessDoctorWorkspace = useRole('DOCTOR');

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
          if ('permissions' in item && !canAccessBilling) {
            return null;
          }
          if ('doctorOnly' in item && !canAccessDoctorWorkspace) {
            return null;
          }

          const Icon = item.icon;
          const isActive =
            location.pathname === item.path ||
            (item.path !== '/' && location.pathname.startsWith(`${item.path}/`));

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
