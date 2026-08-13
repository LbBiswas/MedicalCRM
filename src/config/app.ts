import { env } from './env';

export const appConfig = {
  name: env.appName,
  defaultPageSize: 10,
  maxPageSize: 100,
} as const;
