import { Outlet } from 'react-router-dom';
import { LoadingScreen } from '@/components/feedback/LoadingScreen';
import { useAuthContext } from '@/contexts/useAuthContext';

export function FoundationProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuthContext();

  if (isLoading) {
    return <LoadingScreen label="Loading session..." />;
  }

  if (!isAuthenticated) {
    return <Outlet />;
  }

  return <Outlet />;
}
