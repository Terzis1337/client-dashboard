const currencyFormatter = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('en-US');

// UTC so a date-only deadline like "2026-12-20" never shows as the 19th
const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export const formatCurrency = (value: number | string) => currencyFormatter.format(Number(value));
export const formatNumber = (value: number) => numberFormatter.format(value);
export const formatDate = (iso: string) => dateFormatter.format(new Date(iso));
