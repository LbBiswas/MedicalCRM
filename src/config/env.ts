const readEnv = (key: string, fallback = ''): string => {
  const value = import.meta.env[key];
  return typeof value === 'string' && value.trim().length > 0 ? value : fallback;
};

export const env = {
  apiUrl: readEnv('VITE_API_URL', readEnv('REACT_APP_API_URL', 'http://localhost:4000/hms/api')),
  appName: readEnv('VITE_APP_NAME', 'Hospital Management System'),
  environment: readEnv('MODE', import.meta.env.MODE),
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
} as const;
