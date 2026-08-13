import { env } from '../config';

type LogMetadata = Record<string, unknown>;

const sensitiveKeys = ['authorization', 'password', 'refreshToken', 'token'];

const redactMetadata = (metadata: LogMetadata): LogMetadata =>
  Object.fromEntries(
    Object.entries(metadata).map(([key, value]) => [
      key,
      sensitiveKeys.some((sensitiveKey) => key.toLowerCase().includes(sensitiveKey.toLowerCase()))
        ? '[REDACTED]'
        : value,
    ])
  );

const write = (
  level: 'debug' | 'info' | 'warn' | 'error',
  message: string,
  metadata?: LogMetadata
) => {
  if (env.isProduction && (level === 'debug' || level === 'info')) {
    return;
  }

  const payload = metadata ? [message, redactMetadata(metadata)] : [message];
  console[level](...payload);
};

export const logger = {
  debug(message: string, metadata?: LogMetadata): void {
    write('debug', message, metadata);
  },
  info(message: string, metadata?: LogMetadata): void {
    write('info', message, metadata);
  },
  warn(message: string, metadata?: LogMetadata): void {
    write('warn', message, metadata);
  },
  error(message: string, metadata?: LogMetadata): void {
    write('error', message, metadata);
  },
};
