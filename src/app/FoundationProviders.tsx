import { CssBaseline } from '@mui/material';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import type { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { GlobalErrorBoundary } from '@/components/feedback/GlobalErrorBoundary';
import { AuthProvider } from '@/contexts/AuthContext';
import { SessionProvider } from '@/contexts/SessionContext';
import { queryClient } from '@/app/queryClient';
import { theme } from '@/theme/theme';
import { env } from '@/config';

interface FoundationProvidersProps {
  readonly children: ReactNode;
}

export function FoundationProviders({ children }: FoundationProvidersProps) {
  return (
    <GlobalErrorBoundary>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <SessionProvider>
              <BrowserRouter>{children}</BrowserRouter>
            </SessionProvider>
          </AuthProvider>
          {env.isDevelopment ? <ReactQueryDevtools initialIsOpen={false} /> : null}
        </QueryClientProvider>
      </MuiThemeProvider>
    </GlobalErrorBoundary>
  );
}
