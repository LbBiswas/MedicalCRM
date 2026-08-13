import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/app/AppShell';
import { ComingSoon } from '@/components/Common/ComingSoon';
import { FoundationProtectedRoute } from '@/routes/FoundationProtectedRoute';
import { NotFoundPage } from '@/routes/NotFoundPage';
import { ROUTES } from '@/constants/routes';

const placeholderRoutes = [
  { path: ROUTES.dashboard, title: 'Dashboard' },
  { path: ROUTES.billing, title: 'Billing' },
  { path: ROUTES.patients, title: 'Patients' },
  { path: ROUTES.payments, title: 'Payments' },
  { path: ROUTES.allocations, title: 'Allocations' },
  { path: ROUTES.receipts, title: 'Receipts' },
  { path: ROUTES.refunds, title: 'Refunds' },
  { path: ROUTES.ledger, title: 'Ledger' },
] as const;

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<FoundationProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to={ROUTES.dashboard} replace />} />
          {placeholderRoutes.map((route) => (
            <Route
              key={route.path}
              path={route.path.replace(/^\//, '')}
              element={<ComingSoon title={route.title} />}
            />
          ))}
        </Route>
      </Route>
      <Route path="404" element={<NotFoundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
