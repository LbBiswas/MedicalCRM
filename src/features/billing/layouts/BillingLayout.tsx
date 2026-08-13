import { Outlet } from 'react-router-dom';

export default function BillingLayout() {
  return (
    <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-8" aria-label="Billing module">
      <Outlet />
    </main>
  );
}
