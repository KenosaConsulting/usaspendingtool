/**
 * Reusable export utilities for downloading data as CSV and text as PNG images.
 *
 * @example
 * ```ts
 * import { downloadCsv, exportTextPng } from '@/lib/export-utils';
 *
 * // Export CSV
 * downloadCsv(
 *   'awards.csv',
 *   ['Award ID', 'Amount', 'Recipient'],
 *   [
 *     ['12345', 100000, 'Acme Corp'],
 *     ['67890', 250000, 'Tech Inc'],
 *   ]
 * );
 *
 * // Export text as PNG
 * exportTextPng(
 *   'summary.png',
 *   'Market Analysis Summary',
 *   [
 *     'Total Awards: 1,234',
 *     'Total Value: $45.6M',
 *     'Top Agency: Department of Defense',
 *   ]
 * );
 * ```
 */

/**
 * Escape CSV value by wrapping in quotes and escaping internal quotes.
 *
 * @param value - The value to escape
 * @returns Escaped CSV value
 */
const escapeCsvValue = (value: string | number): string => {
  return `"${String(value).replace(/"/g, '""')}"`;
};

/**
 * Download data as a CSV file.
 *
 * @param filename - Name for the downloaded file (e.g., 'data.csv')
 * @param headers - Array of column headers
 * @param rows - Array of data rows, each row is an array of values
 *
 * @example
 * ```ts
 * downloadCsv(
 *   'awards.csv',
 *   ['Award ID', 'Amount', 'Recipient'],
 *   [
 *     ['12345', 100000, 'Acme Corp'],
 *     ['67890', 250000, 'Tech Inc'],
 *   ]
 * );
 * ```
 */
export const downloadCsv = (
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>,
): void => {
  if (!rows.length) return;

  const csv = [
    headers.map(escapeCsvValue).join(','),
    ...rows.map((row) => row.map(escapeCsvValue).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, filename);
};

/**
 * Export text content as a PNG image.
 *
 * Renders the provided text lines to a canvas with professional styling,
 * then downloads as a PNG file.
 *
 * @param filename - Name for the downloaded file (e.g., 'summary.png')
 * @param title - Title text (displayed in cyan)
 * @param lines - Array of content lines (displayed in light gray)
 *
 * @example
 * ```ts
 * exportTextPng(
 *   'summary.png',
 *   'Market Analysis Summary',
 *   [
 *     'Total Awards: 1,234',
 *     'Total Value: $45.6M',
 *     'Top Agency: Department of Defense',
 *   ]
 * );
 * ```
 */
export const exportTextPng = (filename: string, title: string, lines: string[]): void => {
  if (typeof document === 'undefined') return;

  const width = 1280;
  const padding = 32;
  const lineHeight = 28;
  const height = padding * 2 + lineHeight * (lines.length + 2);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '600 24px "Inter", sans-serif';
  ctx.fillText(title, padding, padding + 10);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '400 18px "Inter", sans-serif';
  lines.forEach((line, index) => {
    ctx.fillText(line, padding, padding + 50 + index * lineHeight);
  });

  canvas.toBlob((blob) => {
    if (!blob) return;
    downloadBlob(blob, filename);
  }, 'image/png');
};

/**
 * Trigger a browser download for a blob.
 *
 * Creates a temporary link element, triggers the download, and cleans up.
 *
 * @param blob - The blob to download
 * @param filename - Name for the downloaded file
 *
 * @example
 * ```ts
 * const blob = new Blob(['Hello World'], { type: 'text/plain' });
 * downloadBlob(blob, 'hello.txt');
 * ```
 */
export const downloadBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
