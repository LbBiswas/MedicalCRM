export const isBlank = (value: string | null | undefined): boolean =>
  !value || value.trim().length === 0;

export const toTitleCase = (value: string): string =>
  value
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
