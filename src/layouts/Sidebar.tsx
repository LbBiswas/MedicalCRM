import type { ComponentType } from 'react';
import {
  Activity,
  Building2,
  Calendar,
  ClipboardList,
  FileText,
  Home,
  Stethoscope,
  TestTube2,
  User,
  Users,
  WalletCards,
  ScanLine,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { hasAnyPermission, hasRole } from '../utils/permissions';
import { LABORATORY_ROUTES } from '../features/laboratory/constants';
import { LABORATORY_PERMISSIONS } from '../features/laboratory/permissions';
import { RADIOLOGY_PERMISSIONS, RADIOLOGY_ROUTES } from '../features/radiology/constants';
import { BILLING_PERMISSIONS, BILLING_ROUTES } from '../features/billing/constants';

interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: ComponentType<{ className?: string }>;
  permissions?: readonly string[];
  role?: string;
}

const navigationItems: readonly NavigationItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/' },
  {
    id: 'patients',
    label: 'Patients',
    icon: Users,
    path: '/patients',
    permissions: ['patients.read'],
  },
  { id: 'doctors', label: 'Doctors', icon: User, path: '/doctors', permissions: ['doctors.read'] },
  {
    id: 'appointments',
    label: 'Appointments',
    icon: Calendar,
    path: '/appointments',
    permissions: ['appointments.read'],
  },
  {
    id: 'doctor-workspace',
    label: 'Doctor Workspace',
    icon: Stethoscope,
    path: '/doctor',
    role: 'DOCTOR',
  },
  {
    id: 'medical-records',
    label: 'Medical Records',
    icon: FileText,
    path: '/medical-records',
    permissions: ['medical_records.read'],
  },
  {
    id: 'prescriptions',
    label: 'Prescriptions',
    icon: ClipboardList,
    path: '/prescriptions',
    permissions: ['prescriptions.read'],
  },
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
  {
    id: 'lab-tests',
    label: 'Lab Tests',
    icon: TestTube2,
    path: LABORATORY_ROUTES.LAB_TESTS,
    permissions: [LABORATORY_PERMISSIONS.LAB_TESTS_READ],
  },
  {
    id: 'lab-orders',
    label: 'Lab Orders',
    icon: ClipboardList,
    path: LABORATORY_ROUTES.LAB_ORDERS,
    permissions: [LABORATORY_PERMISSIONS.LAB_ORDERS_READ],
  },
  {
    id: 'radiology',
    label: 'Radiology',
    icon: ScanLine,
    path: RADIOLOGY_ROUTES.DASHBOARD,
    permissions: [RADIOLOGY_PERMISSIONS.ORDERS_READ, RADIOLOGY_PERMISSIONS.SERVICE_MASTER_READ],
  },
  {
    id: 'departments',
    label: 'Departments',
    icon: Building2,
    path: '/departments',
    permissions: ['departments.read'],
  },
  {
    id: 'specializations',
    label: 'Doctor Specializations',
    icon: Stethoscope,
    path: '/specializations',
    permissions: ['specializations.read'],
  },
  { id: 'about', label: 'About Us', icon: Building2, path: '/about' },
];

export function Sidebar() {
  const location = useLocation();
  const { user } = useAuth();
  const visibleItems = navigationItems.filter(
    (item) =>
      (!item.permissions || hasAnyPermission(user, item.permissions)) &&
      (!item.role || hasRole(user, item.role))
  );

  return (
    <aside className="min-h-[calc(100vh-4rem)] w-64 shrink-0 bg-white shadow-lg">
      <div className="border-b border-gray-200 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
            <Activity className="h-6 w-6 text-white" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Hospital App</h1>
            <p className="text-sm text-gray-500">Hospital Management</p>
          </div>
        </div>
      </div>

      <nav className="mt-6" aria-label="Primary navigation">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.id}
              to={item.path}
              className={`flex w-full items-center gap-3 px-6 py-3 text-left transition-colors ${
                isActive
                  ? 'border-r-2 border-blue-700 bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'text-blue-700' : 'text-gray-500'}`} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
