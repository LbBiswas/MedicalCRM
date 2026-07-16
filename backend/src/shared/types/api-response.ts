export interface ApiSuccessResponse<TData = unknown, TMeta = Record<string, unknown>> {
  readonly success: true;
  readonly message: string;
  readonly data: TData;
  readonly meta?: TMeta;
}

export interface ApiErrorDetail {
  readonly field?: string;
  readonly message: string;
}

export interface ApiErrorResponse {
  readonly success: false;
  readonly message: string;
  readonly errors: readonly ApiErrorDetail[];
  readonly requestId: string;
}
