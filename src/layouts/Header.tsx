import { LogOut, User } from 'lucide-react';
import { useAuth } from '../context/useAuth';

export function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div>
          <p className="text-sm font-medium text-gray-900">Hospital Management System</p>
          <p className="text-xs text-gray-500">Enterprise clinical operations</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 text-sm text-gray-700 sm:flex">
            <User className="h-4 w-4" aria-hidden="true" />
            <span>{user?.fullName ?? user?.username ?? 'User'}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              void logout();
            }}
            className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            aria-label="Log out"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
