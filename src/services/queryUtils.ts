import type { QueryClient } from '@tanstack/react-query';

export const invalidateFeatureQueries = (
  queryClient: QueryClient,
  featureKey: readonly unknown[]
): Promise<void> => queryClient.invalidateQueries({ queryKey: featureKey });

export const resetFeatureQueries = (
  queryClient: QueryClient,
  featureKey: readonly unknown[]
): Promise<void> => queryClient.resetQueries({ queryKey: featureKey });
