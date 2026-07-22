import type { NormalizedApiError } from '../../../types/apiFoundation';

export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error && typeof error === 'object' && 'message' in error) {
    return String((error as Pick<NormalizedApiError, 'message'>).message);
  }
  return fallback;
};
