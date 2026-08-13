import type { ReactNode } from 'react';
import { AuthProvider } from '../context/AuthContext';
import { GlobalErrorBoundary } from '../components/shared/GlobalErrorBoundary';
import { PermissionProvider, QueryProvider, ThemeProvider, ToastProvider } from '../providers';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <GlobalErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <PermissionProvider>
            <QueryProvider>
              <ToastProvider>{children}</ToastProvider>
            </QueryProvider>
          </PermissionProvider>
        </AuthProvider>
      </ThemeProvider>
    </GlobalErrorBoundary>
  );
}
