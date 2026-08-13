import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Breadcrumbs } from './Breadcrumbs';

export function DashboardLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex min-w-0">
        <Sidebar />
        <main className="min-w-0 flex-1 overflow-x-hidden">
          <div className="border-b border-gray-200 bg-white px-4 py-3 sm:px-6">
            <Breadcrumbs />
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
