export interface ApiEnvelope<TData> {
  readonly success: boolean;
  readonly message: string;
  readonly data: TData;
  readonly meta?: Record<string, unknown>;
}

export interface ApiErrorDetail {
  readonly field?: string;
  readonly message: string;
  readonly code?: string;
}

export interface NormalizedApiError {
  readonly status?: number;
  readonly message: string;
  readonly errors: readonly ApiErrorDetail[];
  readonly requestId?: string;
  readonly isNetworkError: boolean;
}
