export { formatCurrency } from './currency';
export { formatDate, formatDateTime } from './date';
export { formatNumber } from './number';
export { trimLeadingSlash } from './routes';
export { storage } from './storage';

export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export const isBlank = (value: string | null | undefined) => !value || value.trim().length === 0;

export const toTitleCase = (value: string) =>
  value
    .split(' ')
    .filter(Boolean)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1).toLowerCase()}`)
    .join(' ');

export const requiredString = (message: string) => ({
  safeParse(value: string) {
    const success = !isBlank(value);
    return {
      error: success ? undefined : message,
      success,
    };
  },
});
