import { QueryClient } from '@tanstack/react-query';
import { apiConfig } from '../config';

const shouldRetry = (failureCount: number, error: unknown) => {
  const status =
    typeof error === 'object' && error !== null && 'status' in error
      ? Number((error as { status?: unknown }).status)
      : undefined;

  if (status && [401, 403, 404, 409, 422].includes(status)) {
    return false;
  }

  return (
    Boolean(status && (apiConfig.retryableStatuses as readonly number[]).includes(status)) &&
    failureCount < 2
  );
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      retry: shouldRetry,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});
