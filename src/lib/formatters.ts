/**
 * Shared formatting utilities for consistent data display across the application
 */

const FALLBACK = '—';

/**
 * Format a number as currency
 * @param value - The number to format
 * @param options - Formatting options
 * @param options.compact - Use compact notation (1.5M, 2.3B, etc.)
 * @returns Formatted currency string or fallback
 * @example
 * formatCurrency(1234567) // "$1,234,567"
 * formatCurrency(1500000, { compact: true }) // "$1.5M"
 * formatCurrency(null) // "—"
 */
export function formatCurrency(
  value?: number | null,
  options?: { compact?: boolean }
): string {
  if (value == null || !Number.isFinite(value)) {
    return FALLBACK;
  }

  if (options?.compact) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value);
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

/**
 * Format a number as a percentage
 * @param value - The number to format (e.g., 0.42 for 42%)
 * @param digits - Number of decimal places (default: 1)
 * @returns Formatted percentage string or fallback
 * @example
 * formatPercent(0.42) // "42.0%"
 * formatPercent(0.4567, 2) // "45.67%"
 * formatPercent(null) // "—"
 */
export function formatPercent(
  value?: number | null,
  digits: number = 1
): string {
  if (value == null || !Number.isFinite(value)) {
    return FALLBACK;
  }

  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

/**
 * Format a Unix timestamp to a readable string
 * @param timestamp - Unix timestamp in seconds
 * @param format - Output format type
 * @returns Formatted timestamp string or fallback
 * @example
 * formatTimestamp(1704034980) // "Dec 31, 2023 14:23"
 * formatTimestamp(1704034980, 'date') // "Dec 31, 2023"
 * formatTimestamp(1704034980, 'time') // "14:23:00"
 * formatTimestamp(1704034980, 'relative') // "2 hours ago"
 */
export function formatTimestamp(
  timestamp?: number,
  format: 'time' | 'date' | 'relative' = 'date'
): string {
  if (timestamp == null || !Number.isFinite(timestamp)) {
    return FALLBACK;
  }

  const date = new Date(timestamp * 1000);

  if (!Number.isFinite(date.getTime())) {
    return FALLBACK;
  }

  switch (format) {
    case 'time':
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

    case 'date':
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });

    case 'relative': {
      const now = Date.now();
      const diff = now - date.getTime();
      const seconds = Math.floor(diff / 1000);
      const minutes = Math.floor(seconds / 60);
      const hours = Math.floor(minutes / 60);
      const days = Math.floor(hours / 24);
      const weeks = Math.floor(days / 7);
      const months = Math.floor(days / 30);
      const years = Math.floor(days / 365);

      if (seconds < 60) return 'just now';
      if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
      if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
      if (days < 7) return `${days} day${days !== 1 ? 's' : ''} ago`;
      if (weeks < 4) return `${weeks} week${weeks !== 1 ? 's' : ''} ago`;
      if (months < 12) return `${months} month${months !== 1 ? 's' : ''} ago`;
      return `${years} year${years !== 1 ? 's' : ''} ago`;
    }

    default: {
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  }
}

/**
 * Format a number with optional compact notation
 * @param value - The number to format
 * @param options - Formatting options
 * @param options.compact - Use compact notation (1.5K, 2.3M, etc.)
 * @param options.decimals - Number of decimal places
 * @returns Formatted number string or fallback
 * @example
 * formatNumber(1234567) // "1,234,567"
 * formatNumber(1500000, { compact: true }) // "1.5M"
 * formatNumber(42.567, { decimals: 2 }) // "42.57"
 * formatNumber(null) // "—"
 */
export function formatNumber(
  value?: number | null,
  options?: { compact?: boolean; decimals?: number }
): string {
  if (value == null || !Number.isFinite(value)) {
    return FALLBACK;
  }

  const formatOptions: Intl.NumberFormatOptions = {};

  if (options?.compact) {
    formatOptions.notation = 'compact';
    formatOptions.maximumFractionDigits = 1;
  }

  if (options?.decimals != null) {
    formatOptions.minimumFractionDigits = options.decimals;
    formatOptions.maximumFractionDigits = options.decimals;
  }

  return new Intl.NumberFormat('en-US', formatOptions).format(value);
}
