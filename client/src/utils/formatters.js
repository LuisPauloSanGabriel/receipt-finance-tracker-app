const CURRENCY_LOCALES = {
  PHP: { locale: 'en-PH', currency: 'PHP' },
  USD: { locale: 'en-US', currency: 'USD' },
  EUR: { locale: 'de-DE', currency: 'EUR' },
  GBP: { locale: 'en-GB', currency: 'GBP' },
  JPY: { locale: 'ja-JP', currency: 'JPY' },
  SGD: { locale: 'en-SG', currency: 'SGD' },
};

/**
 * Formats a numeric amount into a localized currency string (e.g., ₱45,250.00)
 */
export const formatCurrency = (amount, currencyCode = 'PHP') => {
  const numericValue = Number(amount) || 0;
  const config = CURRENCY_LOCALES[currencyCode] || CURRENCY_LOCALES.PHP;

  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.currency,
    minimumFractionDigits: currencyCode === 'JPY' ? 0 : 2,
    maximumFractionDigits: currencyCode === 'JPY' ? 0 : 2,
  }).format(numericValue);
};

/**
 * Formats an ISO date string into a readable date (e.g., Nov 24, 2026)
 */
export const formatDate = (dateString) => {
  if (!dateString) return '—';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Formats a date into YYYY-MM-DD for HTML <input type="date">
 */
export const formatDateForInput = (dateString) => {
  const date = dateString ? new Date(dateString) : new Date();
  return date.toISOString().split('T')[0];
};