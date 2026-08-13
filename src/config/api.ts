import { env } from './env';

export const apiConfig = {
  baseUrl: env.apiUrl,
  timeoutMs: 30_000,
  retryableStatuses: [408, 429, 500, 502, 503, 504],
} as const;
