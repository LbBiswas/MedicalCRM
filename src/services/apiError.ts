import axios from 'axios';
import type { ApiErrorDetail, NormalizedApiError } from '../types/apiFoundation';

interface ErrorResponseBody {
  readonly message?: string;
  readonly errors?: readonly ApiErrorDetail[];
  readonly requestId?: string;
}

function isNormalizedApiError(error: unknown): error is NormalizedApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    'errors' in error &&
    'isNetworkError' in error
  );
}

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (isNormalizedApiError(error)) {
    return error;
  }

  if (!axios.isAxiosError<ErrorResponseBody>(error)) {
    return {
      message: error instanceof Error ? error.message : 'Unexpected error',
      errors: [],
      isNetworkError: false,
    };
  }

  const status = error.response?.status;
  const body = error.response?.data;

  return {
    status,
    message: body?.message ?? error.message ?? 'Request failed',
    errors: body?.errors ?? [],
    requestId: body?.requestId,
    isNetworkError: !error.response,
  };
}
