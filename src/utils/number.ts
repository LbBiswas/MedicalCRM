export const formatNumber = (value: number, locale = 'en-US') =>
  new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
  }).format(value);
